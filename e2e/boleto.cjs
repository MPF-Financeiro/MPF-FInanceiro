const { chromium } = require("playwright");
const BASE = 'http://localhost:3100/financeiro';
const ok = [], falhas = [];
const checa = (c, m) => (c ? ok : falhas).push(m);
const LINHA = '23793.38128 60000.000003 40000.063305 1 89010000012345';

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  await p.goto(`${BASE}/login`);
  await p.fill('input[name="email"]', 'financeiro@sampsdigital.com');
  await p.fill('input[name="password"]', 'financeiro123');
  await p.click('button:has-text("Entrar")');
  await p.waitForURL(/financeiro\/?$/);

  // 1. o boleto do seed aparece na lista e na conta
  await p.goto(`${BASE}/pagar`, { waitUntil: 'domcontentloaded' });
  const linkLista = p.locator('a[aria-label^="Abrir o boleto de DAS"]');
  checa((await linkLista.count()) === 1, 'a lista mostra o boleto da conta em aberto');
  checa((await linkLista.getAttribute('target')) === '_blank', 'o boleto abre em outra aba');

  // 2. anexar boleto numa conta sem boleto
  await p.goto(`${BASE}/pagar?q=Empr%C3%A9stimo`, { waitUntil: 'domcontentloaded' });
  await p.locator('tbody a:has-text("Abrir")').first().click();
  await p.waitForURL(/pagar\/[^/?]+$/); await p.waitForSelector('button:has-text("Anexar boleto")');
  await p.click('button:has-text("Anexar boleto")');
  await p.fill('#boletoUrl', 'https://drive.google.com/file/d/teste-e2e/view');
  await p.fill('#boletoLinha', '12345');
  await p.click('button:has-text("Salvar boleto")');
  await p.waitForTimeout(1200);
  checa((await p.locator('text=a de um boleto tem 47').count()) > 0, 'linha com tamanho errado é recusada');

  await p.fill('#boletoLinha', LINHA);
  await p.click('button:has-text("Salvar boleto")');
  await p.waitForTimeout(1500);
  checa((await p.locator('text=Boleto guardado na conta.').count()) > 0, 'salva o boleto');
  const abrir = p.locator('a:has-text("Abrir o PDF no Drive")');
  checa((await abrir.getAttribute('href')) === 'https://drive.google.com/file/d/teste-e2e/view', 'o link do Drive fica na conta');
  checa((await p.locator(`code:has-text("${LINHA}")`).count()) === 1, 'a linha aparece formatada como o banco imprime');

  // 3. tirar o boleto
  await p.click('button:has-text("Trocar")');
  await p.fill('#boletoUrl', '');
  await p.fill('#boletoLinha', '');
  await p.click('button:has-text("Salvar boleto")');
  await p.waitForTimeout(1500);
  checa((await p.locator('text=Boleto removido da conta.').count()) > 0, 'os dois em branco tiram o boleto');
  checa((await p.locator('a:has-text("Abrir o PDF no Drive")').count()) === 0, 'sem boleto, sem botão de abrir');

  // 4. só leitura vê, mas não mexe
  const l = await b.newPage();
  await l.goto(`${BASE}/login`);
  await l.fill('input[name="email"]', 'leitura@sampsdigital.com');
  await l.fill('input[name="password"]', 'financeiro123');
  await l.click('button:has-text("Entrar")');
  await l.waitForURL(/financeiro\/?$/);
  await l.goto(`${BASE}/pagar`, { waitUntil: 'domcontentloaded' });
  await l.locator('tr:has(a[aria-label^="Abrir o boleto de DAS"]) a:has-text("Abrir")').first().click();
  await l.waitForURL(/pagar\/[^/?]+$/); await l.waitForSelector('text=Abrir o PDF no Drive', { timeout: 8000 }).catch(() => {});
  checa((await l.locator('a:has-text("Abrir o PDF no Drive")').count()) === 1, 'só leitura abre o boleto');
  checa((await l.locator('button:has-text("Trocar")').count()) === 0, 'só leitura não troca o boleto');

  await b.close();
  console.log(`PASSOU (${ok.length}):`); ok.forEach((m) => console.log('  ok ', m));
  if (falhas.length) { console.log(`FALHOU (${falhas.length}):`); falhas.forEach((m) => console.log('  xx ', m)); process.exit(1); }
})();
