# Coleta Fácil BV — Etapa 2

Verificação realizada em 30/11/2026. Continuação do projeto HOW VIII da UNIVALI, preservando o aplicativo e o histórico do repositório.

## O que foi feito

- Revisão do cadastro, consulta da próxima coleta, edição, cancelamento e armazenamento local.
- Correção na leitura dos dados: as duas listas precisam existir e conter somente números inteiros de 0 a 6. Dados inválidos agora são tratados pela mensagem de erro da tela, sem apagar o cadastro nem provocar uma falha de renderização.
- Inclusão de seis testes de integração com a tela real, as funções de armazenamento e as funções de datas. O AsyncStorage e as partes nativas são simulados pelo Jest; isso não comprova funcionamento em um celular físico.
- Atualização das versões de compatibilidade indicadas pelo Expo dentro do SDK 58.
- Perfil `preview` do EAS mantido para APK instalável, com versão local explícita. A pasta de evidências fica fora do envio ao EAS.

## Resultados reais

| Execução | Passaram | Falharam | Não executados |
|---|---:|---:|---:|
| Testes existentes, antes das alterações | 14 | 0 | 0 |
| TDD: novo teste antes da correção | 0 | 1 | 5 |
| TDD: o mesmo teste depois da correção | 1 | 0 | 5 |
| Primeira execução dos testes de integração | 4 | 2 | 0 |
| Suíte final: unitários e integração | 28 | 0 | 0 |

Os cinco testes não executados no ciclo TDD foram excluídos pelo filtro `--testNamePattern`, que executou somente a regra escolhida. Na primeira execução da integração, um teste excedeu o limite de cinco segundos e outro comparou parte da mensagem como se fosse o texto completo. O limite passou para quinze segundos e a comparação passou a usar expressão regular. Os registros das falhas foram preservados.

Os seis cenários de integração verificam: cadastrar e reabrir; editar e reabrir; cancelar; remover todos os dias; falhar na gravação e tentar novamente; carregar dados inválidos sem quebrar a tela e repetir a leitura depois de corrigir os dados de teste.

## Ciclo real de TDD

1. **Vermelho:** o novo teste gravou `{ "comum": null, "reciclavel": [] }` no armazenamento simulado e esperou uma rejeição. A função antiga retornou esse objeto: o teste falhou com código de saída 1.
2. **Verde:** a validação foi adicionada em `armazenamento.js`. O mesmo teste passou com código de saída 0.
3. **Revisão:** a solução ficou dentro da função existente, sem criar uma arquitetura nova. Foram acrescentados casos de dados inválidos e testes de integração; a suíte final passou.

O código anterior, o teste usado, o código corrigido e o diff estão nos arquivos `02-*` e `03-*`. Os logs incluem comando, horário UTC e código de saída. Os arquivos JSON são relatórios produzidos pelo próprio Jest.

## Android e APK

A checagem final de dependências passou (`06-dependencias-finais.txt`). A exportação Android também passou (`09-exportacao-android-final.txt`). Ela gerou o pacote JavaScript/Hermes; **isso não é um APK e não equivale a testar no Android**.

Na primeira tentativa, o APK **não foi gerado**. O EAS CLI 27.11.0 retornou `Not logged in` e a tentativa de build foi bloqueada por ausência de conta Expo autenticada. Consulte `10-eas-conta.txt` e `11-tentativa-apk.txt`. Não existe um link de download de APK desta etapa.

Para concluir, na pasta do projeto:

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
```

Entre na sua conta Expo. Na configuração, selecione Android e aceite criar ou vincular o projeto. Se solicitado, permita gerar um Android Keystore novo. Aguarde a conclusão e baixe o APK pelo link fornecido pelo EAS. Caso o serviço solicite um plano pago, confira as opções da sua conta antes de contratar.

## Conferência manual pendente

Não houve instalação nem teste em celular ou emulador nesta etapa. No Android, instale o APK, cadastre dias nos dois tipos, consulte a próxima coleta, edite, cancele uma alteração e reabra o aplicativo. Depois ative o modo avião, edite e salve novamente; feche e reabra para conferir a persistência offline.

Como seu celular é iPhone, será necessário um Android emprestado ou um emulador Android para instalar o APK. A prévia do navegador serve para demonstrar a interface, mas não substitui essa validação.

## Prints e demais evidências

Não foram obtidos prints novos: a ferramenta de controle do navegador falhou duas vezes com `computer-use request timed out: service_info`. Nenhuma captura ou validação visual desta etapa foi inventada. A prévia local foi iniciada na porta 8083 para uma futura conferência, separada do cadastro existente na porta 8082.

Os arquivos `01-*` a `11-*` registram testes, TDD, compatibilidade, exportações e bloqueio do APK. Os logs de tentativas anteriores foram mantidos para mostrar o processo real. O relatório acadêmico não foi modificado.

## Atualização: APK gerado em 30/11/2026

O login foi concluído e o EAS terminou com status FINISHED. O projeto foi vinculado à conta `ed_schz`. O APK 1.0.0 foi baixado e sua assinatura Android v2 validada com o verificador oficial Google apksig 8.12.0. Os registros estão em `12-apk-gerado.json` e `12-validacao-apk.txt`. Os registros anteriores de autenticação permanecem como histórico da primeira tentativa.

[Baixar APK instalável](https://expo.dev/artifacts/eas/BrAbsSUf9BTTH0HVRD6mCd0-eJ21fpyju5LDTPQelCA.apk).

No tablet Android, baixe o APK, abra o arquivo e permita a instalação dessa origem quando solicitado. Depois confira cadastro, consulta, edição e persistência em modo avião. A instalação no tablet ainda depende do usuário; não foi realizada nesta execução.
