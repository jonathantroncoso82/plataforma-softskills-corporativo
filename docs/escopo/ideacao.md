# Ideação — Visão de Produto

## Ideia principal

Uma plataforma corporativa greenfield para aplicação, gestão e acompanhamento de testes de soft skills — como Âncora de Carreira e Perfil Comportamental DISC — que permite construir perfis individuais dos colaboradores, registrar histórico de avaliações e acompanhar a evolução comportamental ao longo do tempo, apoiando decisões de desenvolvimento de pessoas e gestão de talentos.

## Valor para o negócio

Centralização dos dados de soft skills em um único repositório reduz o tempo de análise de perfis comportamentais em até 50%, eliminando processos manuais e planilhas descentralizadas. A visibilidade contínua da evolução dos colaboradores em testes como DISC e Âncora de Carreira tende a aumentar o engajamento e a retenção de talentos, com potencial de redução de turnover em torno de 20 a 30%. Decisões de alocação, promoção e desenvolvimento ficam mais embasadas em dados objetivos, reduzindo vieses e acelerando ciclos de gestão de pessoas. O resultado esperado é ganho direto de produtividade para RH e lideranças, além de maior alinhamento entre perfil comportamental e função exercida, impactando positivamente o desempenho organizacional.

## Requisitos não funcionais

A plataforma deve estar disponível 99,5% do tempo em horário comercial, com janelas de manutenção programadas fora do expediente e tempo de recuperação máximo de 4 horas em caso de falha crítica. O tempo de resposta das páginas principais deve ser inferior a 2 segundos para 95% das requisições sob carga normal, e o carregamento de relatórios e dashboards de perfil comportamental não deve ultrapassar 4 segundos. O sistema deve suportar ao menos 500 usuários simultâneos sem degradação perceptível de desempenho.

Em relação à conformidade com a LGPD, todos os dados pessoais e resultados de avaliações dos funcionários devem ser classificados como dados sensíveis de perfil comportamental e tratados com base legal explícita, preferencialmente consentimento registrado ou legítimo interesse documentado. A plataforma deve permitir o exercício dos direitos dos titulares, incluindo acesso, correção, portabilidade e exclusão dos dados, com fluxo operacional definido e prazo de atendimento de até 15 dias. Os dados devem ser armazenados em servidores localizados no Brasil ou em países com nível de proteção equivalente reconhecido pela ANPD. O tráfego de dados deve ser criptografado em trânsito via TLS 1.2 ou superior, e os dados em repouso devem ser armazenados com criptografia AES-256. O acesso às informações de perfil comportamental deve ser restrito por papéis e registrado em logs de auditoria com retenção mínima de 12 meses. A plataforma deve contar com política de retenção e descarte de dados definida, eliminando registros desnecessários conforme prazo estabelecido pela organização.

## Personas

Colaborador (funcionário avaliado): principal usuário do sistema, responde aos testes de soft skills e acompanha seu próprio perfil comportamental e evolução ao longo do tempo.

Gestor de pessoas ou líder direto: acompanha os resultados das avaliações de sua equipe, identifica pontos de desenvolvimento e apoia decisões de crescimento profissional.

Profissional de RH ou People Analytics: administra a plataforma, configura os testes disponíveis, dispara ciclos de avaliação, analisa dados agregados e gera relatórios estratégicos sobre o capital humano da organização.

Executivo ou diretor de pessoas: consome visões consolidadas para embasar decisões de alocação, sucessão e cultura organizacional, sem operar diretamente os testes.

Administrador técnico da plataforma: responsável por integrações, gestão de acessos, segurança e manutenção do ambiente, impactado por requisitos de escalabilidade e conformidade de dados.

## Funcionalidades

- Cadastro e gerenciamento de funcionários com histórico de avaliações; biblioteca de testes configuráveis (Âncora de Carreira, DISC e outros); aplicação de testes com experiência guiada para o respondente; geração automática de perfis comportamentais a partir dos resultados; painel de evolução individual com linha do tempo de avaliações; comparativo de perfis entre funcionários ou por equipe; gestão de ciclos de avaliação com agendamento e notificações; exportação de relatórios individuais e coletivos em PDF e planilha; controle de acesso por papéis (RH, gestor, colaborador); dashboard executivo com indicadores agregados de soft skills por área ou empresa.

## Stakeholders

Diretor de RH ou Chief People Officer: principal patrocinador e aprovador do projeto, define prioridades estratégicas e autoriza orçamento. Gerente de RH e equipe de Desenvolvimento Humano: influenciadores diretos, responsáveis por configurar os testes, interpretar resultados e conduzir planos de desenvolvimento. Líderes e gestores de área: aprovam e acompanham a aplicação dos testes em seus times, utilizam os perfis gerados para decisões de alocação e crescimento. Colaboradores: usuários finais que respondem aos testes e acessam seus próprios resultados e histórico de evolução. Time de TI ou engenharia interna: influencia decisões de infraestrutura, segurança e integração com sistemas existentes como HRIS e Active Directory. Jurídico e DPO: informados e consultados para garantir conformidade com LGPD no tratamento de dados comportamentais e resultados individuais. Alta liderança e C-level: informados periodicamente sobre indicadores agregados de cultura e desenvolvimento organizacional extraídos da plataforma.

## Regras de negócio

A plataforma deve garantir que cada funcionário só possa realizar uma instância ativa de cada tipo de teste por vez, impedindo respostas duplicadas para o mesmo ciclo de avaliação. Um teste iniciado deve ser concluído ou explicitamente cancelado antes de uma nova tentativa ser aberta para o mesmo instrumento. Os resultados de um teste só podem ser gerados e exibidos após todas as questões obrigatórias serem respondidas, sem exceção. O perfil de um funcionário é composto pelo conjunto dos resultados válidos de todos os testes aplicados, e nenhum resultado pode ser removido retroativamente, apenas marcado como histórico ao ser substituído por uma avaliação mais recente. A progressão e a comparação de evolução exigem no mínimo dois registros válidos do mesmo tipo de teste para o mesmo funcionário. Cada tipo de teste possui uma estrutura de questões e escala de pontuação própria e imutável em tempo de execução, não podendo ser alterada após a aplicação ter sido iniciada para qualquer funcionário. A atribuição de testes a funcionários deve ser realizada por um usuário com perfil de gestor ou administrador, sendo vedada a autoatribuição sem autorização explícita de um responsável. O acesso aos resultados individuais é restrito ao próprio funcionário, ao seu gestor direto e a administradores, respeitando o princípio de menor privilégio. Relatórios consolidados de equipe não podem expor dados individuais identificáveis sem consentimento registrado do funcionário avaliado. A plataforma deve manter rastreabilidade completa de quem aplicou, quem respondeu e quando cada teste foi realizado, sendo esse registro auditável e inalterável.

