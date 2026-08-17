import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import usuariosRoutes from './routes/usuarios';
import categoriasRoutes from './routes/categorias-testes';
import testesRoutes from './routes/testes';
import questoesRoutes from './routes/questoes';
import opcoesRespostaRoutes from './routes/opcoes-resposta';
import resultadosRoutes from './routes/resultados-testes';
import perfisRoutes from './routes/perfis';
import evolucoesRoutes from './routes/evolucoes';
import competenciasRoutes from './routes/competencias';
import healthRoutes from './routes/health';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/categorias-testes', categoriasRoutes);
app.use('/api/testes', testesRoutes);
app.use('/api/questoes', questoesRoutes);
app.use('/api/opcoes-resposta', opcoesRespostaRoutes);
app.use('/api/resultados-testes', resultadosRoutes);
app.use('/api/perfis', perfisRoutes);
app.use('/api/evolucoes', evolucoesRoutes);
app.use('/api/competencias', competenciasRoutes);
app.use('/api/health', healthRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
