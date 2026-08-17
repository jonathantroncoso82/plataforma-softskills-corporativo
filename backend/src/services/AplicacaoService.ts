import pool from '../database/connection';

export interface IniciarAplicacaoDTO {
  ciclo_id: number;
  teste_id: number;
  usuario_id: number;
}

export interface ResponderQuestaoDTO {
  questao_id: number;
  opcao_resposta_id: number;
  texto_resposta?: string;
}

export class AplicacaoService {
  async iniciar(dto: IniciarAplicacaoDTO) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Verifica se ciclo está ativo
      const cicloRes = await client.query(
        `SELECT id, status FROM ciclos_avaliacao WHERE id = $1`,
        [dto.ciclo_id]
      );
      if (cicloRes.rows.length === 0) throw new Error('Ciclo não encontrado');
      if (cicloRes.rows[0].status !== 'ativo') throw new Error('Ciclo não está ativo');

      // Verifica se teste está associado ao ciclo
      const cicloTesteRes = await client.query(
        `SELECT id FROM ciclo_testes WHERE ciclo_id = $1 AND teste_id = $2`,
        [dto.ciclo_id, dto.teste_id]
      );
      if (cicloTesteRes.rows.length === 0) throw new Error('Teste não está associado a este ciclo');

      // Verifica se usuário é participante do ciclo
      const participanteRes = await client.query(
        `SELECT id FROM ciclo_participantes WHERE ciclo_id = $1 AND usuario_id = $2`,
        [dto.ciclo_id, dto.usuario_id]
      );
      if (participanteRes.rows.length === 0) throw new Error('Usuário não é participante deste ciclo');

      // Verifica se já existe aplicação em andamento ou concluída
      const existenteRes = await client.query(
        `SELECT id, status FROM aplicacoes_teste
         WHERE ciclo_id = $1 AND teste_id = $2 AND usuario_id = $3
         AND status IN ('iniciado', 'em_andamento', 'concluido')`,
        [dto.ciclo_id, dto.teste_id, dto.usuario_id]
      );
      if (existenteRes.rows.length > 0) {
        const ex = existenteRes.rows[0];
        if (ex.status === 'concluido') throw new Error('Este teste já foi concluído neste ciclo');
        // Retorna a aplicação existente se ainda em andamento
        await client.query('COMMIT');
        return await this.buscarPorId(ex.id);
      }

      // Busca total de questões do teste
      const totalRes = await client.query(
        `SELECT COUNT(*) as total FROM questoes WHERE teste_id = $1 AND ativo = true`,
        [dto.teste_id]
      );
      const total_questoes = parseInt(totalRes.rows[0].total);

      const novaRes = await client.query(
        `INSERT INTO aplicacoes_teste
           (ciclo_id, teste_id, usuario_id, status, total_questoes, questoes_respondidas, iniciado_em)
         VALUES ($1, $2, $3, 'iniciado', $4, 0, NOW())
         RETURNING *`,
        [dto.ciclo_id, dto.teste_id, dto.usuario_id, total_questoes]
      );

      await client.query('COMMIT');
      return novaRes.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async buscarPorId(id: number) {
    const res = await pool.query(
      `SELECT a.*,
              t.titulo as teste_titulo, t.descricao as teste_descricao, t.tipo as teste_tipo,
              c.nome as ciclo_nome,
              u.nome as usuario_nome
       FROM aplicacoes_teste a
       JOIN testes t ON t.id = a.teste_id
       JOIN ciclos_avaliacao c ON c.id = a.ciclo_id
       JOIN usuarios u ON u.id = a.usuario_id
       WHERE a.id = $1`,
      [id]
    );
    return res.rows[0] || null;
  }

  async listar(filters: { usuario_id?: number; ciclo_id?: number; status?: string }) {
    const conditions: string[] = ['1=1'];
    const params: any[] = [];
    let idx = 1;

    if (filters.usuario_id) {
      conditions.push(`a.usuario_id = $${idx++}`);
      params.push(filters.usuario_id);
    }
    if (filters.ciclo_id) {
      conditions.push(`a.ciclo_id = $${idx++}`);
      params.push(filters.ciclo_id);
    }
    if (filters.status) {
      conditions.push(`a.status = $${idx++}`);
      params.push(filters.status);
    }

    const res = await pool.query(
      `SELECT a.*,
              t.titulo as teste_titulo, t.tipo as teste_tipo,
              c.nome as ciclo_nome,
              u.nome as usuario_nome
       FROM aplicacoes_teste a
       JOIN testes t ON t.id = a.teste_id
       JOIN ciclos_avaliacao c ON c.id = a.ciclo_id
       JOIN usuarios u ON u.id = a.usuario_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY a.iniciado_em DESC`,
      params
    );
    return res.rows;
  }

  async responder(aplicacao_id: number, usuario_id: number, dto: ResponderQuestaoDTO) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const apRes = await client.query(
        `SELECT * FROM aplicacoes_teste WHERE id = $1 AND usuario_id = $2`,
        [aplicacao_id, usuario_id]
      );
      if (apRes.rows.length === 0) throw new Error('Aplicação não encontrada');
      const aplicacao = apRes.rows[0];
      if (aplicacao.status === 'concluido') throw new Error('Esta aplicação já foi concluída');
      if (aplicacao.status === 'expirado') throw new Error('Esta aplicação expirou');

      // Verifica se questão pertence ao teste
      const questaoRes = await client.query(
        `SELECT q.*, t.id as tipo_teste FROM questoes q
         JOIN testes t ON t.id = q.teste_id
         WHERE q.id = $1 AND q.teste_id = $2 AND q.ativo = true`,
        [dto.questao_id, aplicacao.teste_id]
      );
      if (questaoRes.rows.length === 0) throw new Error('Questão não encontrada neste teste');

      // Verifica se opção pertence à questão
      const opcaoRes = await client.query(
        `SELECT * FROM opcoes_resposta WHERE id = $1 AND questao_id = $2`,
        [dto.opcao_resposta_id, dto.questao_id]
      );
      if (opcaoRes.rows.length === 0) throw new Error('Opção de resposta inválida');
      const opcao = opcaoRes.rows[0];

      // Upsert resposta
      const existeResposta = await client.query(
        `SELECT id FROM respostas_aplicacao WHERE aplicacao_id = $1 AND questao_id = $2`,
        [aplicacao_id, dto.questao_id]
      );

      let isNova = false;
      if (existeResposta.rows.length > 0) {
        await client.query(
          `UPDATE respostas_aplicacao
           SET opcao_resposta_id = $1, texto_resposta = $2, pontuacao = $3, respondido_em = NOW()
           WHERE aplicacao_id = $4 AND questao_id = $5`,
          [dto.opcao_resposta_id, dto.texto_resposta || null, opcao.peso || 0, aplicacao_id, dto.questao_id]
        );
      } else {
        await client.query(
          `INSERT INTO respostas_aplicacao
             (aplicacao_id, questao_id, opcao_resposta_id, texto_resposta, pontuacao, respondido_em)
           VALUES ($1, $2, $3, $4, $5, NOW())`,
          [aplicacao_id, dto.questao_id, dto.opcao_resposta_id, dto.texto_resposta || null, opcao.peso || 0]
        );
        isNova = true;
      }

      // Atualiza status e contador
      const novoStatus = 'em_andamento';
      const incremento = isNova ? 1 : 0;
      await client.query(
        `UPDATE aplicacoes_teste
         SET status = $1, questoes_respondidas = questoes_respondidas + $2
         WHERE id = $3`,
        [novoStatus, incremento, aplicacao_id]
      );

      await client.query('COMMIT');
      return await this.buscarPorId(aplicacao_id);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async finalizar(aplicacao_id: number, usuario_id: number) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const apRes = await client.query(
        `SELECT * FROM aplicacoes_teste WHERE id = $1 AND usuario_id = $2`,
        [aplicacao_id, usuario_id]
      );
      if (apRes.rows.length === 0) throw new Error('Aplicação não encontrada');
      const aplicacao = apRes.rows[0];
      if (aplicacao.status === 'concluido') throw new Error('Aplicação já foi concluída');

      // Soma pontuação total
      const pontuacaoRes = await client.query(
        `SELECT COALESCE(SUM(pontuacao), 0) as total FROM respostas_aplicacao WHERE aplicacao_id = $1`,
        [aplicacao_id]
      );
      const pontuacao_total = parseFloat(pontuacaoRes.rows[0].total);

      // Busca pontuação máxima possível
      const maxRes = await client.query(
        `SELECT COALESCE(SUM(or2.peso), 0) as max_pont
         FROM questoes q
         JOIN opcoes_resposta or2 ON or2.questao_id = q.id
         WHERE q.teste_id = $1 AND q.ativo = true
         AND or2.peso = (
           SELECT MAX(or3.peso) FROM opcoes_resposta or3 WHERE or3.questao_id = q.id
         )`,
        [aplicacao.teste_id]
      );
      const pontuacao_maxima = parseFloat(maxRes.rows[0].max_pont) || 1;
      const percentual = Math.round((pontuacao_total / pontuacao_maxima) * 100);

      await client.query(
        `UPDATE aplicacoes_teste
         SET status = 'concluido',
             pontuacao_total = $1,
             pontuacao_maxima = $2,
             percentual_acerto = $3,
             concluido_em = NOW()
         WHERE id = $4`,
        [pontuacao_total, pontuacao_maxima, percentual, aplicacao_id]
      );

      await client.query('COMMIT');
      return await this.buscarPorId(aplicacao_id);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async obterResultado(aplicacao_id: number, usuario_id: number) {
    const aplicacao = await this.buscarPorId(aplicacao_id);
    if (!aplicacao) throw new Error('Aplicação não encontrada');
    if (aplicacao.usuario_id !== usuario_id && aplicacao.usuario_id !== undefined) {
      // admins podem ver qualquer; aqui deixamos o controller controlar isso
    }
    if (aplicacao.status !== 'concluido') throw new Error('Aplicação ainda não foi concluída');

    const respostasRes = await pool.query(
      `SELECT ra.*,
              q.texto as questao_texto, q.ordem as questao_ordem, q.dimensao,
              or2.texto as opcao_texto, or2.peso as opcao_peso,
              or2.dimensao_disc, or2.ancora_carreira
       FROM respostas_aplicacao ra
       JOIN questoes q ON q.id = ra.questao_id
       JOIN opcoes_resposta or2 ON or2.id = ra.opcao_resposta_id
       WHERE ra.aplicacao_id = $1
       ORDER BY q.ordem`,
      [aplicacao_id]
    );

    return {
      aplicacao,
      respostas: respostasRes.rows,
    };
  }
}

export default new AplicacaoService();
