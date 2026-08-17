# Nava Flow - Sistema de Gestão de Desempenho e Perfis

## Visão Geral

Nava Flow é um sistema completo de gestão de desempenho, perfis e relatórios de funcionários, desenvolvido com:

- **Backend**: Node.js 18+, NestJS, TypeORM, PostgreSQL
- **Frontend**: React 18+, Material-UI (MUI)
- **Autenticação**: JWT
- **Banco de Dados**: PostgreSQL com migrations versionadas

## Arquitetura

### Backend

```
backend/
├── src/
│   ├── controllers/        # Controladores HTTP
│   ├── services/           # Lógica de negócio
│   ├── entities/           # Modelos TypeORM
│   ├── dtos/               # Data Transfer Objects
│   ├── modules/            # Módulos NestJS
│   ├── middleware/         # Middleware customizado
│   ├── decorators/         # Decoradores customizados
│   ├── database/           # Configuração e migrations
│   ├── config/             # Configurações
│   └── main.ts             # Ponto de entrada
└── package.json
```

### Frontend

```
frontend/
├── src/
│   ├── pages/              # Componentes de página
│   ├── components/         # Componentes reutilizáveis
│   ├── services/           # Serviços API
│   ├── hooks/              # Custom hooks
│   ├── context/            # React Context
│   ├── types/              # Tipos TypeScript
│   ├── utils/              # Utilitários
│   ├── App.tsx             # Componente raiz
│   └── main.tsx            # Ponto de entrada
└── package.json
```

## Instalação

### Backend

1. Instale as dependências:
```bash
cd backend
npm install
```

2. Configure as variáveis de ambiente (arquivo `.env`):
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/nava_flow
JWT_SECRET=sua_chave_secreta_muito_segura
JWT_EXPIRATION=24h
```

3. Execute as migrations:
```bash
npm run typeorm migration:run
```

4. Inicie o servidor:
```bash
npm run start:dev
```

### Frontend

1. Instale as dependências:
```bash
cd frontend
npm install
```

2. Configure as variáveis de ambiente (arquivo `.env`):
```env
VITE_API_URL=http://localhost:3000
```

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

## Banco de Dados

### Tabelas Principais

#### `usuarios`
Armazena informações de usuários do sistema.
- `id`: UUID (PK)
- `nome`: string
- `email`: string (UNIQUE)
- `senha`: string (hash)
- `role`: enum ('admin', 'gerente', 'rh', 'usuario')
- `status`: enum ('ativo', 'inativo')
- `criado_em`: timestamp
- `atualizado_em`: timestamp

#### `funcionarios`
Armazena dados dos funcionários.
- `id`: UUID (PK)
- `nome`: string
- `email`: string (UNIQUE)
- `cargo`: string
- `departamento_id`: UUID (FK)
- `gestor_id`: UUID (FK, nullable)
- `data_admissao`: date
- `status`: enum ('ativo', 'inativo', 'afastado')
- `criado_em`: timestamp
- `atualizado_em`: timestamp

#### `ciclos`
Define ciclos de avaliação.
- `id`: UUID (PK)
- `nome`: string
- `descricao`: text
- `data_inicio`: date
- `data_fim`: date
- `status`: enum ('planejamento', 'ativo', 'encerrado')
- `criado_em`: timestamp
- `atualizado_em`: timestamp

#### `perfis_detalhados`
Armazena perfis detalhados de funcionários por ciclo.
- `id`: UUID (PK)
- `funcionario_id`: UUID (FK)
- `ciclo_id`: UUID (FK)
- `data_avaliacao`: timestamp
- `competencias`: JSONB
- `desempenho_geral`: decimal (0-100)
- `pontos_fortes`: text
- `areas_melhoria`: text
- `observacoes`: text
- `status`: enum ('ativo', 'inativo', 'arquivado')
- `criado_em`: timestamp
- `atualizado_em`: timestamp
- `UNIQUE(funcionario_id, ciclo_id)`

#### `historico_perfis`
Rastreia alterações e versões dos perfis.
- `id`: UUID (PK)
- `perfil_id`: UUID (FK)
- `funcionario_id`: UUID (FK)
- `ciclo_id`: UUID (FK)
- `versao`: int
- `dados_anteriores`: JSONB
- `dados_novos`: JSONB
- `tipo_alteracao`: varchar
- `descricao_alteracao`: text
- `criado_em`: timestamp
- `criado_por`: UUID (FK)
- `motivo_alteracao`: text

#### `relatorios`
Armazena relatórios gerados.
- `id`: UUID (PK)
- `funcionario_id`: UUID (FK)
- `ciclo_id`: UUID (FK)
- `perfil_id`: UUID (FK, nullable)
- `titulo`: varchar
- `descricao`: text
- `tipo_relatorio`: enum ('desempenho', 'desenvolvimento', 'potencial', 'customizado')
- `conteudo`: JSONB
- `status`: enum ('rascunho', 'finalizado', 'aprovado', 'entregue')
- `data_geracao`: timestamp
- `data_entrega`: timestamp
- `data_aprovacao`: timestamp
- `aprovado_por`: UUID (FK, nullable)
- `metricas_snapshot`: JSONB
- `observacoes`: text
- `criado_em`: timestamp
- `atualizado_em`: timestamp

#### `metricas_consolidadas`
Armazena métricas consolidadas por ciclo.
- `id`: UUID (PK)
- `ciclo_id`: UUID (FK)
- `departamento_id`: UUID (FK, nullable)
- `data_consolidacao`: timestamp
- `total_funcionarios`: int
- `total_avaliados`: int
- `taxa_conclusao`: decimal (0-100)
- `desempenho_medio`: decimal
- `desempenho_minimo`: decimal
- `desempenho_maximo`: decimal
- `desempenho_mediano`: decimal
- `desvio_padrao`: decimal
- `distribuicao_desempenho`: JSONB
- `kpis`: JSONB
- `tendencias`: JSONB
- `insights`: text
- `status`: enum ('processando', 'concluído', 'erro')
- `criado_em`: timestamp
- `atualizado_em`: timestamp

## API Endpoints

### Perfis Detalhados

#### Listar perfis por ciclo
```
GET /api/perfis/ciclo/:cicloId?skip=0&take=10
```

#### Listar perfis por funcionário
```
GET /api/perfis/funcionario/:funcionarioId?skip=0&take=10
```

#### Obter perfil por ID
```
GET /api/perfis/:id
```

#### Criar perfil
```
POST /api/perfis
Body: {
  "funcionario_id": "uuid",
  "ciclo_id": "uuid",
  "competencias": {...},
  "desempenho_geral": 85,
  "pontos_fortes": "...",
  "areas_melhoria": "...",
  "observacoes": "..."
}
```

#### Atualizar perfil
```
PUT /api/perfis/:id
Body: {campos a atualizar}
```

#### Deletar perfil
```
DELETE /api/perfis/:id
```

#### Obter histórico de perfil
```
GET /api/perfis/historico/:funcionarioId?skip=0&take=10
```

### Relatórios

#### Listar relatórios
```
GET /api/relatorios?skip=0&take=10
```

#### Obter relatório
```
GET /api/relatorios/:id
```

#### Criar relatório
```
POST /api/relatorios
Body: {
  "funcionario_id": "uuid",
  "ciclo_id": "uuid",
  "titulo": "...",
  "tipo_relatorio": "desempenho",
  "conteudo": {...}
}
```

#### Gerar relatório automático
```
POST /api/relatorios/gerar/:funcionarioId/:cicloId
```

#### Atualizar relatório
```
PUT /api/relatorios/:id
Body: {campos a atualizar}
```

#### Deletar relatório
```
DELETE /api/relatorios/:id
```

### Dashboard

#### Obter métricas por ciclo
```
GET /api/dashboard/metricas/:cicloId
```

#### Consolidar métricas
```
POST /api/dashboard/consolidar/:cicloId
```

#### Obter todos os KPIs
```
GET /api/dashboard/kpis
```

## Estrutura de Dados

### Competências (JSON)
```json
{
  "lideranca": {
    "score": 8,
    "comentario": "Demonstra ótima capacidade de liderança"
  },
  "comunicacao": {
    "score": 7,
    "comentario": "Comunicação clara e objetiva"
  },
  "tecnico": {
    "score": 9,
    "comentario": "Excelente conhecimento técnico"
  }
}
```

### KPIs (JSON)
```json
{
  "desempenho_medio": {
    "valor": 78.5,
    "meta": 75,
    "percentual_atingimento": 104.67,
    "tendencia": "acima"
  },
  "taxa_conclusao": {
    "valor": 95,
    "meta": 100,
    "percentual_atingimento": 95,
    "tendencia": "estavel"
  }
}
```

## Autenticação

O sistema usa JWT (JSON Web Token) para autenticação:

1. Login retorna um token JWT
2. Token é incluído no header `Authorization: Bearer <token>`
3. Token expira em 24 horas por padrão

### Roles
- `admin`: Acesso total
- `gerente`: Gerencia equipe e perfis
- `rh`: Acesso a relatórios e métricas
- `usuario`: Acesso restrito aos próprios dados

## Scripts Disponíveis

### Backend
```bash
# Desenvolvimento
npm run start:dev

# Build
npm run build

# Produção
npm start

# Migrations
npm run typeorm migration:generate -- src/database/migrations/Nome
npm run typeorm migration:run
npm run typeorm migration:revert

# Testes
npm run test
npm run test:cov
```

### Frontend
```bash
# Desenvolvimento
npm run dev

# Build
npm run build

# Preview
npm run preview

# Testes
npm run test
```

## Contribuindo

1. Crie uma branch para sua feature: `git checkout -b feature/MinhaFeature`
2. Commit suas mudanças: `git commit -m 'Adiciona MinhaFeature'`
3. Push para a branch: `git push origin feature/MinhaFeature`
4. Abra um Pull Request

## Licença

MIT

## Suporte

Para suporte, abra uma issue no repositório ou entre em contato com o time de desenvolvimento.
