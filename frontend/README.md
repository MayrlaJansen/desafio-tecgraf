# Sistema de Gestão de Funcionários e Pagamentos

Este projeto foi desenvolvido como parte do desafio técnico do Tecgraf/PUC-Rio.

A proposta é criar um sistema para gerenciar funcionários e facilitar o processamento e o acompanhamento dos pagamentos, com uma interface simples e organizada.

Durante o desenvolvimento, procurei separar bem as responsabilidades do frontend e do backend, manter o código organizado e criar funcionalidades que fossem úteis no dia a dia.

## 1. Tecnologias utilizadas

### Backend
- Java 21
- Spring Boot
- Spring Data JPA
- PostgreSQL
- Flyway para gerenciamento das migrações do banco de dados
- Maven

### Frontend
- Angular 22
- TypeScript
- HTML e SCSS
- RxJS
- Lucide para os ícones
- jsPDF para exportação de relatórios em PDF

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
│   └── Código da API em Java com Spring Boot
│
├── frontend/
│   └── Aplicação web desenvolvida com Angular
│
├── database/
│   └── Arquivos relacionados ao banco de dados
│
└── README.md
```

Essa separação facilita a manutenção e permite trabalhar no frontend e no backend de forma independente.

## 4. Decisões de desenvolvimento

Algumas decisões foram tomadas pensando na organização, manutenção e evolução do sistema.

**Separação entre frontend e backend**

Optei por manter o frontend e o backend separados. O Angular consome a API REST desenvolvida em Spring Boot por meio de requisições HTTP.

Isso permite que cada parte tenha suas próprias responsabilidades e facilita futuras alterações.

**Regras de negócio no backend**

As regras relacionadas ao processamento e ao cálculo dos pagamentos ficam centralizadas no backend. Assim, o frontend não precisa conhecer ou reproduzir esses cálculos.

**Banco de dados PostgreSQL**

Escolhi o PostgreSQL para armazenar as informações do sistema, por ser um banco relacional que permite organizar os dados e manter relacionamentos entre as entidades.

**Migrações com Flyway**

Utilizei o Flyway para organizar as alterações na estrutura do banco de dados. Assim, as mudanças podem ser versionadas e aplicadas de maneira controlada.

**Organização do frontend**

No Angular, procurei separar as páginas, os serviços e os componentes. Os serviços ficam responsáveis pela comunicação com a API, enquanto as páginas cuidam da apresentação e das interações.

Também utilizei recursos como Signals e Computed para trabalhar com estados e valores derivados na interface.

**Internacionalização**

Implementei suporte a três idiomas: português, inglês e espanhol. A ideia foi evitar textos fixos espalhados pelas páginas e centralizar as traduções em um serviço.

**Interface e experiência de uso**

Procurei manter uma interface simples, com navegação organizada, feedback para as ações do usuário, responsividade e opção de tema escuro.

## 5. API REST

Desenvolvi a API utilizando Spring Boot, seguindo o padrão REST. As operações são organizadas por recursos, utilizando os métodos HTTP de acordo com a finalidade de cada endpoint.

A comunicação entre o frontend e o backend é feita por requisições HTTP, com dados em JSON. A exportação de pagamentos é disponibilizada em formato CSV.

### 5.1. Endpoints de funcionários

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/employees` | Lista todos os funcionários ativos. |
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

A resposta contém um arquivo CSV para download, com os dados dos pagamentos do período selecionado.

**Consultar CEPs dos funcionários ativos**

```http
GET /api/employees/active/zip-codes
```

### 5.4. Decisões sobre a API

Optei por separar os endpoints de funcionários e pagamentos, organizando as operações de acordo com os recursos do sistema.

Utilizei `GET` para consultas e `POST` para o processamento dos pagamentos, pois essa operação executa uma ação que gera registros no banco de dados.

Também mantive as regras de negócio no backend, deixando o frontend responsável apenas pela comunicação com a API e pela apresentação das informações.

As validações são realizadas no backend para evitar que dados inválidos sejam processados e para manter as regras centralizadas.

## 6. Como executar o projeto

Para executar o sistema localmente, é necessário ter instalado:

- Java 21.
- Node.js e npm.
- PostgreSQL.
- Git.

### 6.1. Configurando o banco de dados

O projeto utiliza um banco PostgreSQL chamado `payment_db` e um usuário chamado `payment`.

Antes de iniciar o backend, crie o banco de dados e configure o acesso de acordo com as informações utilizadas no ambiente local.

As migrações do banco são gerenciadas pelo Flyway.

#### 6.1.1 Estrutura do banco de dados

Utilizei chaves primárias, chaves estrangeiras e restrições para manter a integridade dos dados. Por exemplo, o banco impede pagamentos duplicados para o mesmo funcionário no mesmo período e não permite valores negativos.

Também criei índices para auxiliar nas consultas de funcionários ativos e nos registros de ponto.

### 6.2. Executando o backend

Abra um terminal na pasta `backend`:

```powershell
cd backend
```

Inicie a aplicação:

```powershell
.\mvnw.cmd spring-boot:run
```

O backend ficará disponível em:

```text
http://localhost:8080
```

### 6.3. Executando o frontend

Abra outro terminal na pasta `frontend`:

```powershell
cd frontend
```

Instale as dependências:

```powershell
npm install
```

Inicie a aplicação:

```powershell
ng serve
```

O frontend ficará disponível em:

```text
http://localhost:4200/
```

Com o backend, o banco de dados e o frontend em execução, será possível utilizar o sistema pelo navegador.

## 7. Compilação e testes

### Backend

Para compilar o backend:

```powershell
.\mvnw.cmd clean compile
```

Para executar os testes:

```powershell
.\mvnw.cmd test
```

### Frontend

Para compilar o frontend:

```powershell
ng build
```

Para executar os testes:

```powershell
ng test
```

## 8. Considerações finais

O desenvolvimento deste projeto foi uma oportunidade de trabalhar com tecnologias diferentes e integrar conhecimentos de frontend, backend e banco de dados.

Procurei construir uma aplicação funcional, organizada e que pudesse ser evoluída futuramente.

Além de implementar as funcionalidades solicitadas, também tive preocupação com a experiência de uso, a separação das responsabilidades e a facilidade de manutenção do código.