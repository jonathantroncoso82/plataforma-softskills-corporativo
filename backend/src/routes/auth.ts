import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../database/connection';

const router = express.Router();

interface LoginRequest {
  email: string;
  senha: string;
}

interface RegisterRequest {
  email: string;
  senha: string;
  nome_completo: string;
  departamento?: string;
  cargo?: string;
}

interface TokenPayload {
  id: string;
  email: string;
  iat?: number;
  exp?: number;
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, senha, nome_completo, departamento, cargo } = req.body as RegisterRequest;

    if (!email || !senha || !nome_completo) {
      return res.status(400).json({ error: 'Email, senha e nome_completo são obrigatórios' });
    }

    // Verificar se usuário já existe
    const existingUser = await pool.query('SELECT id FROM usuarios WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'Email já cadastrado' });
    }

    // Hash da senha
    const senha_hash = await bcrypt.hash(senha, 10);
    const id = uuidv4();

    // Inserir usuário
    await pool.query(
      `INSERT INTO usuarios (id, email, senha_hash, nome_completo, departamento, cargo, ativo)
       VALUES ($1, $2, $3, $4, $5, $6, true)`,
      [id, email, senha_hash, nome_completo, departamento || null, cargo || null]
    );

    // Gerar token
    const token = jwt.sign(
      { id, email } as TokenPayload,
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      id,
      email,
      nome_completo,
      token
    });
  } catch (error) {
    console.error('Erro ao registrar:', error);
    res.status(500).json({ error: 'Erro ao registrar usuário' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body as LoginRequest;

    if (!email || !senha) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    // Buscar usuário
    const result = await pool.query(
      'SELECT id, email, senha_hash, nome_completo, ativo FROM usuarios WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const user = result.rows[0];

    if (!user.ativo) {
      return res.status(401).json({ error: 'Usuário inativo' });
    }

    // Verificar senha
    const passwordMatch = await bcrypt.compare(senha, user.senha_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Gerar token
    const token = jwt.sign(
      { id: user.id, email: user.email } as TokenPayload,
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '24h' }
    );

    res.status(200).json({
      id: user.id,
      email: user.email,
      nome_completo: user.nome_completo,
      token
    });
  } catch (error) {
    console.error('Erro ao fazer login:', error);
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
});

export default router;
