# Sistema de Gestão de Funcionários e Pagamentos

Este projeto foi desenvolvido como parte do desafio técnico do Tecgraf/PUC-Rio.

A proposta é criar um sistema para gerenciar funcionários e facilitar o processamento e o acompanhamento dos pagamentos, com uma interface simples e organizada.

Durante o desenvolvimento, procurei separar bem as responsabilidades do frontend e do backend, manter o código organizado e criar funcionalidades que fossem úteis no dia a dia.

## 1. Tecnologias utilizadas

### Backend
- Java 21
- Spring Boot
- Spring Data JPA
- PostgreSQL 17
- Flyway para gerenciamento das migrações do banco de dados
- Maven

### Frontend
- Angular 22
- TypeScript
- HTML e SCSS
- RxJS
- Lucide para os ícones
- jsPDF para exportação de relatórios em PDF

### Infraestrutura
- Docker
- Docker Compose

## 2. Funcionalidades implementadas

### Dashboard
O dashboard apresenta uma visão geral das informações do sistema, permitindo acompanhar os principais indicadores, como:
- Total de funcionários.
- Quantidade de pagamentos processados.
- Total da folha de pagamento.
- Quantidade de CEPs cadastrados.
- Gráfico com os valores de pagamento por funcionário.
- Atalhos para acessar as principais funcionalidades.

### Gestão de funcionários
- Listagem dos funcionários ativos.
- Exibição das principais informações cadastrais.
- Pesquisa por nome ou CPF.
- Atualização da listagem.

### Processamento de pagamentos
Permite selecionar um período de referência e realizar o processamento dos pagamentos dos funcionários.

O processamento e as regras de cálculo ficam no backend. Dessa forma, o frontend não precisa repetir as regras de negócio, ficando responsável por enviar as solicitações e apresentar os resultados.

### Histórico de pagamentos
Permite consultar os pagamentos já processados e acompanhar os registros históricos dos funcionários.

### Exportações
O sistema permite exportar informações dos pagamentos em dois formatos:
- CSV, para facilitar a utilização dos dados em planilhas.
- PDF, para gerar um documento mais organizado e fácil de consultar.

### Consulta de CEPs
Apresenta os CEPs relacionados aos funcionários ativos, evitando exibir informações de funcionários que não estão mais ativos.

### Outros recursos
- Interface responsiva, adaptada para desktop e celular.
- Modo claro e modo escuro.
- Suporte a português, inglês e espanhol.
- Mensagens de carregamento, sucesso e erro.
- Ícones padronizados com Lucide.

## 3. Organização do projeto

O projeto está dividido em três diretórios principais:

```text
desafio-tecgraf/
│
├── backend/
│   ├── src/
│   │   └── main/resources/db/migration/
│   ├── Dockerfile
│   └── .dockerignore
│
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── .dockerignore
│
├── database/
│   └── initial_setup.sql
│
├── docker-compose.yml
├── .env.example
└── README.md
```

Essa separação facilita a manutenção e permite trabalhar no frontend e no backend de forma independente.

## 4. Decisões de desenvolvimento

### Separação entre frontend e backend

Optei por manter o frontend e o backend separados. O Angular consome a API REST desenvolvida em Spring Boot por meio de requisições HTTP.

Isso permite que cada parte tenha suas próprias responsabilidades e facilita futuras alterações.

### Regras de negócio no backend

As regras relacionadas ao processamento e ao cálculo dos pagamentos ficam centralizadas no backend. Assim, o frontend não precisa conhecer ou reproduzir esses cálculos.

### Banco de dados PostgreSQL

Escolhi o PostgreSQL para armazenar as informações do sistema, por ser um banco relacional que permite organizar os dados e manter relacionamentos entre as entidades.

### Migrações com Flyway

Utilizei o Flyway para organizar as alterações na estrutura do banco de dados. Assim, as mudanças podem ser versionadas e aplicadas de maneira controlada.

### Organização do frontend

No Angular, procurei separar as páginas, os serviços e os componentes. Os serviços ficam responsáveis pela comunicação com a API, enquanto as páginas cuidam da apresentação e das interações.

Também utilizei recursos como Signals e Computed para trabalhar com estados e valores derivados na interface.

### Internacionalização

Implementei suporte a três idiomas: português, inglês e espanhol. A ideia foi evitar textos fixos espalhados pelas páginas e centralizar as traduções em um serviço.

### Interface e experiência de uso

Procurei manter uma interface simples, com navegação organizada, feedback para as ações do usuário, responsividade e opção de tema escuro.

### Containerização com Docker

Utilizei Docker Compose para facilitar a inicialização e integração dos serviços da aplicação.

O ambiente é composto por três contêineres:
- PostgreSQL: banco de dados.
- Backend: API Spring Boot.
- Frontend: aplicação Angular com renderização SSR.

As configurações de conexão e credenciais são fornecidas por variáveis de ambiente.

## 5. API REST

Desenvolvi a API utilizando Spring Boot, seguindo o padrão REST. As operações são organizadas por recursos, utilizando os métodos HTTP de acordo com a finalidade de cada endpoint.

A comunicação entre o frontend e o backend é feita por requisições HTTP, com dados em JSON. As exportações são disponibilizadas em CSV e PDF.

### 5.1. Endpoints de funcionários

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/employees` | Lista os funcionários ativos. |
| GET | `/api/employees/{cpf}` | Consulta um funcionário pelo CPF. |
| GET | `/api/employees/active/zip-codes` | Lista os CEPs dos funcionários ativos. |

### 5.2. Endpoints de pagamentos

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/api/payments/process` | Processa os pagamentos com base em uma data de referência. |
| GET | `/api/payments/{cpf}/history` | Consulta o histórico de pagamentos de um funcionário. |
| GET | `/api/payments/summary?month={mês}&year={ano}` | Consulta os pagamentos de um determinado período. |
| GET | `/api/payments/export?month={mês}&year={ano}` | Exporta os pagamentos do período em CSV. |

### 5.3. Exemplos de utilização

**Processar pagamentos**

Requisição:

```http
POST /api/payments/process
Content-Type: application/json
```

Corpo da requisição:

```json
{
  "referenceDate": "2026-12-10"
}
```

O processamento considera o mês anterior à data informada. Nesse exemplo, os pagamentos serão referentes a novembro de 2026.

O endpoint retorna HTTP `201 Created`, com informações sobre a quantidade de funcionários processados e o período da folha.

**Consultar funcionários ativos**

```http
GET /api/employees
```

**Consultar funcionário pelo CPF**

```http
GET /api/employees/12345678901
```

**Consultar histórico de pagamentos**

```http
GET /api/payments/12345678901/history
```

**Consultar resumo dos pagamentos**

```http
GET /api/payments/summary?month=11&year=2026
```

**Exportar pagamentos em CSV**

```http
GET /api/payments/export?month=11&year=2026
```

**Consultar CEPs dos funcionários ativos**

```http
GET /api/employees/active/zip-codes
```

### 5.4. Decisões sobre a API

Optei por separar os endpoints de funcionários e pagamentos, organizando as operações de acordo com os recursos do sistema.

Utilizei `GET` para consultas e `POST` para o processamento dos pagamentos, pois essa operação executa uma ação que gera registros no banco de dados.

Também mantive as regras de negócio no backend, deixando o frontend responsável apenas pela comunicação com a API e pela apresentação das informações.

As validações são realizadas no backend para evitar que dados inválidos sejam processados e para manter as regras centralizadas.

## 6. Como executar o projeto com Docker

A forma recomendada de executar o projeto é utilizando Docker Compose. Dessa maneira, o banco de dados, o backend e o frontend são inicializados de forma integrada.

### 6.1. Pré-requisitos

É necessário ter instalado:
- Git.
- Docker Desktop (com Docker Compose).

Não é necessário instalar Java, Node.js ou PostgreSQL separadamente para executar o ambiente containerizado.

### 6.2. Clonar o repositório

```bash
git clone https://github.com/MayrlaJansen/desafio-tecgraf.git
```

Acesse a pasta do projeto:

```bash
cd desafio-tecgraf
```

### 6.3. Configurar as variáveis de ambiente

Na raiz do projeto, crie o arquivo `.env` a partir do modelo disponibilizado:

No PowerShell:

```powershell
Copy-Item .env.example .env
```

Edite o arquivo `.env` e defina uma senha segura para o PostgreSQL.

Exemplo:

```dotenv
DB_NAME=payment_db
DB_USERNAME=payment
DB_PASSWORD=sua_senha_segura
```

O arquivo `.env` contém configurações locais e não deve ser enviado ao repositório. O `.env.example` serve como modelo para configuração do ambiente.

### 6.4. Construir e iniciar os serviços

Na raiz do projeto, execute:

```bash
docker compose up -d --build
```

O Docker Compose irá:
1. Construir a imagem do backend.
2. Construir a imagem do frontend.
3. Inicializar o PostgreSQL.
4. Aguardar o banco de dados ficar saudável.
5. Inicializar o backend.
6. Inicializar o frontend.

O Flyway executará automaticamente as migrações pendentes do banco de dados.

### 6.5. Acessar a aplicação

Após a inicialização dos serviços, acesse:

| Serviço | Endereço |
|---|---|
| Frontend Angular | http://localhost:4000 |
| Backend Spring Boot | http://localhost:8080 |
| API de funcionários | http://localhost:8080/api/employees |
| PostgreSQL | localhost:5432 |

### 6.6. Verificar os contêineres

Para verificar se os serviços estão em execução:

```bash
docker compose ps
```

Para consultar os logs:

```bash
docker compose logs -f
```

Para consultar os logs de um serviço específico:

```bash
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db
```

### 6.7. Parar os serviços

Para parar os contêineres:

```bash
docker compose down
```

Esse comando preserva os dados armazenados no volume persistente do PostgreSQL.

Para remover também o volume do banco de dados e seus dados:

```bash
docker compose down -v
```

**Atenção:** o segundo comando apaga os dados persistidos no banco.

## 7. Banco de dados e dados de demonstração

O projeto utiliza PostgreSQL e Flyway para gerenciar a estrutura e a evolução do banco.

### 7.1. Migrações automáticas

Os scripts de migração estão localizados em:

```text
backend/src/main/resources/db/migration/
```

As migrações são executadas automaticamente durante a inicialização do backend.

### 7.2. Script SQL consolidado

Também disponibilizei o arquivo:

```text
database/initial_setup.sql
```

Esse script reúne a criação das tabelas, restrições, índices e inserção dos dados fictícios.

Ele pode ser utilizado para inicializar manualmente um banco PostgreSQL vazio, fora do fluxo de migrações do Flyway.

**Importante:** não execute o script consolidado em um banco que já recebeu as migrações do Flyway, pois as tabelas e os registros já terão sido criados.

### 7.3. Dados fictícios

Para facilitar a demonstração e os testes, foram incluídos dados fictícios de:
- 8 funcionários, sendo 7 ativos.
- 24 registros de pagamentos, referentes a setembro, outubro e novembro de 2026.
- 16 registros de ponto.
- Endereços com CEPs fictícios.

Os dados são exclusivamente ilustrativos e não representam informações reais.

## 8. Compilação e testes

Os testes podem ser executados localmente, sem depender dos contêineres.

### Backend

Na pasta `backend`:

Para compilar:

```powershell
.\mvnw.cmd clean compile
```

Para executar os testes:

```powershell
.\mvnw.cmd test
```

Para executar a verificação completa:

```powershell
.\mvnw.cmd clean verify
```

### Frontend

Na pasta `frontend`:

Instalar as dependências:

```bash
npm install
```

Executar os testes:

```bash
npm test
```

Construir a aplicação:

```bash
npm run build
```

## 9. Execução local sem Docker (opcional)

Também é possível executar os serviços separadamente durante o desenvolvimento.

Nesse cenário, é necessário ter instalado Java 21, Node.js, npm e PostgreSQL.

### Backend

Na pasta `backend`:

```powershell
.\mvnw.cmd spring-boot:run
```

O backend ficará disponível em:

```text
http://localhost:8080
```

### Frontend

Na pasta `frontend`:

```bash
npm install
npx ng serve
```

O frontend ficará disponível em:

```text
http://localhost:4200/
```

É necessário configurar o PostgreSQL e as variáveis de ambiente do backend antes de iniciar a aplicação.

## 10. Considerações finais

O desenvolvimento deste projeto foi uma oportunidade de trabalhar com tecnologias diferentes e integrar conhecimentos de frontend, backend e banco de dados.

Procurei construir uma aplicação funcional, organizada e que pudesse ser evoluída futuramente.

Além de implementar as funcionalidades solicitadas, também tive preocupação com a experiência de uso, a separação das responsabilidades, a containerização e a facilidade de manutenção do código.