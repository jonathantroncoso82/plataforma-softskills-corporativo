import express from 'express';
import cors from 'cors';
import ciclosRoutes from './routes/ciclos';
import aplicacoesRoutes from './routes/aplicacoes';
import questoesRoutes from './routes/questoes';
import resultadoTesteRoutes from './routes/resultados-testes';
import respostasQuestoesRoutes from './routes/respostas-questoes';
import evolucoesRoutes from './routes/evolucoes';
import perfisRoutes from './routes/perfis';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/ciclos', ciclosRoutes);
app.use('/api/aplicacoes', aplicacoesRoutes);
app.use('/api/questoes', questoesRoutes);
app.use('/api/resultados-testes', resultadoTesteRoutes);
app.use('/api/respostas-questoes', respostasQuestoesRoutes);
app.use('/api/evolucoes', evolucoesRoutes);
app.use('/api/perfis', perfisRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
