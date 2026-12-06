# Como uma mudança chega aos clientes

1. Trabalhar na branch `reformulacao-hora-certa` e enviar para `develop`.
2. O GitHub roda o CI (tipos, lint, testes, build). Verde = pode seguir.
3. A Vercel publica `develop` em **horacertaapp-staging.vercel.app** (banco de teste).
4. Se a mudança tem migration: aplicar primeiro no banco de staging e conferir.
5. Testar no staging (teste de usabilidade da sprint).
6. Enviar para `main`: a Vercel publica em **horacertaapp.vercel.app**.
7. Se tem migration: aplicar no banco de produção junto com o envio.

## Configuração única no GitHub (feita pela dona)
Settings → Branches → Add rule para `main`: marcar "Require status checks to pass" e escolher **verificar**. Assim nada com CI vermelho entra em produção.
