# PsicoPDG • Consultório web

Angular 21, TypeScript e Node 22.12+. Agenda semanal, lista diária, evolução de cada sessão, cadastro de pacientes e responsáveis, controle de pagamentos e progresso dos pacotes.

## Desenvolvimento

1. Inicie a [API](https://github.com/samukaoliveira/psicoPDG-api) na porta 8080. O HTTP de desenvolvimento precisa de COOKIE_SECURE=false.
2. Execute `npm ci` e `npm start`.
3. Abra [localhost:4200](http://localhost:4200) e use o login configurado na API. O proxy encaminha /api para 127.0.0.1:8080.

Para iniciar API, web e PostgreSQL em conjunto, siga a [receita com Compose](https://github.com/samukaoliveira/psicoPDG-api#teste-local-com-docker-compose). Mantenha os dois repositórios na mesma pasta pai.

## Fluxo de atendimento

- Em **Pacientes**, cadastre nome, responsável e telefone opcional. Marque anamnese anterior somente se já ocorreu fora do sistema. Abra o paciente para consultar sua linha do tempo.
- Em **Agenda**, escolha o dia e clique em **Agendar sessão**. O primeiro encontro de pacientes novos é a anamnese de R$ 90. As sessões de 50 minutos podem ser individuais de R$ 80 ou pacotes de quatro semanas por R$ 300 em Pix ou dinheiro e R$ 315 no cartão.
- Abra uma sessão para remarcar, confirmar, cancelar, registrar falta ou salvar a evolução. Salve o texto antes de mudar de tela. O botão Atualizar busca alterações do celular. Em caso de conflito, preserve suas anotações antes de fechar a janela e atualizar.
- Em **Financeiro**, abra a cobrança, selecione a forma e marque Pago. Cada pacote tem uma cobrança única. Não são processadas transações bancárias.

## Teste e publicação

`npm test` executa testes de datas e preços e gera coverage/lcov.info. `npm run build` cria dist/psicopdg-front/browser. Após o build, `docker build -t psicopdg-front .` cria a imagem com Nginx. Configure API_UPSTREAM como host:porta na rede interna. Mantenha HTTPS na entrada e sirva a API pela mesma origem.

O workflow segue o SNFin-front. A imagem samukaoliveira/psicopdg-front é publicada em push com os secrets DOCKER_USERNAME e DOCKER_PASSWORD. Configure SONAR_TOKEN e SONAR_HOST_URL para análise e, se necessário, a variável SONAR_PROJECT_KEY. Sem esses segredos o CI ainda executa testes e build.
