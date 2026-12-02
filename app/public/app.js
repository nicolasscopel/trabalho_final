import { configurarCampoCpf, formatarDigitosCpf } from './cpfInput.js';

const estado = {
  usuario: null,
  atividades: [],
  minhasInscricoes: [],
};

const elMsg = document.getElementById('mensagem-global');
const elNavUsuario = document.getElementById('nav-usuario');
const elBtnSair = document.getElementById('btn-sair');
const elSecaoAcesso = document.getElementById('secao-acesso');
const elSecaoPerfil = document.getElementById('secao-perfil');
const elSecaoMinhas = document.getElementById('secao-minhas-inscricoes');
const elListaAtividades = document.getElementById('lista-atividades');
const elListaMinhas = document.getElementById('lista-minhas-inscricoes');
const elCaixaSandbox = document.getElementById('caixa-sandbox');

const formLogin = document.getElementById('form-login');
const formCadastro = document.getElementById('form-cadastro');
const painelVerificar = document.getElementById('painel-verificar');
const formVerificar = document.getElementById('form-verificar');
const formReenviar = document.getElementById('form-reenviar');

const tabEntrar = document.getElementById('tab-entrar');
const tabCadastro = document.getElementById('tab-cadastro');
const tabVerificar = document.getElementById('tab-verificar');
const inputCadastroCpf = document.getElementById('input-cadastro-cpf');
const btnGerarCpfFicticio = document.getElementById('btn-gerar-cpf-ficticio');
const dicaCpfFicticio = document.getElementById('dica-cpf-ficticio');
const btnEditarNome = document.getElementById('btn-editar-nome');
const formEditarNome = document.getElementById('form-editar-nome');
const inputEditarNome = document.getElementById('input-editar-nome');
const btnCancelarEditarNome = document.getElementById('btn-cancelar-editar-nome');
const elResumoConsolidado = document.getElementById('resumo-certificado-consolidado');
const btnCertConsolidado = document.getElementById('btn-certificado-consolidado');

function calcularDigitoCpf(base) {
  const pesoInicial = base.length + 1;
  let soma = 0;
  for (let i = 0; i < base.length; i++) {
    soma += Number(base[i]) * (pesoInicial - i);
  }
  const resto = (soma * 10) % 11;
  return resto === 10 ? 0 : resto;
}

function gerarCpfFicticioFormatado() {
  let base9 = '';
  do {
    base9 = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
  } while (/^(\d)\1{8}$/.test(base9));

  const dv1 = calcularDigitoCpf(base9);
  const dv2 = calcularDigitoCpf(base9 + dv1);
  return formatarDigitosCpf(`${base9}${dv1}${dv2}`);
}

for (const campoCpf of document.querySelectorAll('input[name="cpf"]')) {
  configurarCampoCpf(campoCpf);
}

function mostrarMensagem(texto, tipo = 'ok') {
  elMsg.textContent = texto;
  elMsg.className = `alerta ${tipo === 'erro' ? 'alerta-erro' : 'alerta-ok'}`;
}

function limparMensagem() {
  elMsg.className = 'alerta oculto';
  elMsg.textContent = '';
}

async function api(url, opcoes = {}) {
  const resp = await fetch(url, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(opcoes.headers || {}),
    },
    ...opcoes,
  });
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(dados?.erro?.mensagem || `Erro HTTP ${resp.status}`);
  }
  return dados;
}

function formatarDataHora(iso) {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

function formatarCarga(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h > 0 && m > 0) return `${h}h${m}min`;
  if (h > 0) return `${h}h`;
  return `${m}min`;
}

function selecionarAba(qual) {
  tabEntrar.classList.toggle('ativa', qual === 'entrar');
  tabCadastro.classList.toggle('ativa', qual === 'cadastro');
  tabVerificar.classList.toggle('ativa', qual === 'verificar');

  formLogin.classList.toggle('oculto', qual !== 'entrar');
  formCadastro.classList.toggle('oculto', qual !== 'cadastro');
  painelVerificar.classList.toggle('oculto', qual !== 'verificar');
}

function mostrarSandbox(sandbox) {
  elCaixaSandbox.replaceChildren();
  if (!sandbox?.verificarUrl) {
    elCaixaSandbox.classList.add('oculto');
    return;
  }
  const titulo = document.createElement('strong');
  titulo.textContent = `${sandbox.aviso} `;
  const link = document.createElement('a');
  link.href = sandbox.verificarUrl;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Clique aqui para simular a verificação de e-mail';
  elCaixaSandbox.append(titulo, link);
  elCaixaSandbox.classList.remove('oculto');
}

function renderizarPerfil() {
  const u = estado.usuario;
  if (!u) {
    elSecaoAcesso.classList.remove('oculto');
    elSecaoPerfil.classList.add('oculto');
    elSecaoMinhas.classList.add('oculto');
    elBtnSair.classList.add('oculto');
    formEditarNome.classList.add('oculto');
    elNavUsuario.textContent = '';
    return;
  }

  elSecaoAcesso.classList.add('oculto');
  elSecaoPerfil.classList.remove('oculto');
  elSecaoMinhas.classList.remove('oculto');
  elBtnSair.classList.remove('oculto');
  elNavUsuario.textContent = `${u.nome} (${u.papel})`;

  document.getElementById('perfil-nome').textContent = u.nome;
  document.getElementById('perfil-email').textContent = u.email;
  const badge = document.getElementById('perfil-badge-verificado');
  if (u.emailVerificado) {
    badge.textContent = 'E-mail verificado';
    badge.className = 'badge badge-ok';
  } else {
    badge.textContent = 'E-mail pendente de verificação';
    badge.className = 'badge badge-aviso';
  }
}

function renderizarAtividades() {
  elListaAtividades.replaceChildren();
  if (estado.atividades.length === 0) {
    const p = document.createElement('p');
    p.className = 'meta';
    p.textContent = 'Nenhuma atividade cadastrada até o momento.';
    elListaAtividades.appendChild(p);
    return;
  }

  const inscricoesAtivasPorAtividade = new Set(
    estado.minhasInscricoes.filter((i) => i.status === 'ativa').map((i) => i.atividadeId),
  );

  for (const a of estado.atividades) {
    const card = document.createElement('div');
    card.className = 'atividade-item';

    const info = document.createElement('div');
    info.className = 'atividade-info';

    const h3 = document.createElement('h3');
    h3.textContent = a.titulo;
    info.appendChild(h3);

    if (a.descricao) {
      const desc = document.createElement('p');
      desc.className = 'meta';
      desc.textContent = a.descricao;
      info.appendChild(desc);
    }

    const horario = document.createElement('p');
    horario.className = 'meta';
    horario.textContent = `${formatarDataHora(a.inicio)} até ${formatarDataHora(a.fim)} • Carga horária: ${formatarCarga(a.cargaHorariaMinutos)}`;
    info.appendChild(horario);

    const acoes = document.createElement('div');
    acoes.className = 'acoes';

    const badgeVagas = document.createElement('span');
    badgeVagas.className = `badge ${a.vagasDisponiveis > 0 ? 'badge-ok' : 'badge-aviso'}`;
    badgeVagas.textContent = `${a.vagasDisponiveis} / ${a.vagas} vagas`;
    acoes.appendChild(badgeVagas);

    if (estado.usuario) {
      const jaInscrito = inscricoesAtivasPorAtividade.has(a.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      if (jaInscrito) {
        btn.className = 'btn-secundario';
        btn.textContent = 'Inscrito';
        btn.disabled = true;
      } else if (a.vagasDisponiveis <= 0) {
        btn.className = 'btn-secundario';
        btn.textContent = 'Lotada';
        btn.disabled = true;
      } else {
        btn.className = 'btn-primario';
        btn.textContent = 'Inscrever-se';
        btn.addEventListener('click', () => void inscrever(a.id));
      }
      acoes.appendChild(btn);
    }

    card.append(info, acoes);
    elListaAtividades.appendChild(card);
  }
}

function renderizarMinhasInscricoes() {
  elListaMinhas.replaceChildren();
  if (!estado.usuario) return;

  const confirmadas = estado.minhasInscricoes.filter(
    (ins) => ins.status === 'ativa' && ins.presente,
  );
  const minutosConfirmados = confirmadas.reduce(
    (soma, ins) => soma + (ins.atividade?.cargaHorariaMinutos || 0),
    0,
  );

  if (confirmadas.length > 0) {
    elResumoConsolidado.textContent = `Presença confirmada em ${confirmadas.length} ${confirmadas.length === 1 ? 'atividade' : 'atividades'} • Carga horária acumulada: ${formatarCarga(minutosConfirmados)}`;
    btnCertConsolidado.classList.remove('oculto');
  } else {
    elResumoConsolidado.textContent =
      'O certificado consolidado será liberado assim que houver ao menos 1 presença confirmada.';
    btnCertConsolidado.classList.add('oculto');
  }

  if (estado.minhasInscricoes.length === 0) {
    const p = document.createElement('p');
    p.className = 'meta';
    p.textContent = 'Você ainda não se inscreveu em nenhuma atividade.';
    elListaMinhas.appendChild(p);
    return;
  }

  for (const ins of estado.minhasInscricoes) {
    const card = document.createElement('div');
    card.className = 'atividade-item';

    const info = document.createElement('div');
    info.className = 'atividade-info';
    const h3 = document.createElement('h3');
    h3.textContent = ins.atividade.titulo;
    const pHorario = document.createElement('p');
    pHorario.className = 'meta';
    pHorario.textContent = `${formatarDataHora(ins.atividade.inicio)} • Carga: ${formatarCarga(ins.atividade.cargaHorariaMinutos)}`;
    info.append(h3, pHorario);

    const acoes = document.createElement('div');
    acoes.className = 'acoes';

    if (ins.status === 'cancelada') {
      const b = document.createElement('span');
      b.className = 'badge badge-neutro';
      b.textContent = 'Cancelada';
      acoes.appendChild(b);
    } else {
      const bPresenca = document.createElement('span');
      bPresenca.className = `badge ${ins.presente ? 'badge-ok' : 'badge-aviso'}`;
      bPresenca.textContent = ins.presente ? 'Presença confirmada' : 'Aguardando presença';
      acoes.appendChild(bPresenca);

      if (ins.podeEmitirCertificado) {
        const btnCert = document.createElement('button');
        btnCert.type = 'button';
        btnCert.className = 'btn-sucesso';
        btnCert.textContent = 'Baixar certificado (PDF)';
        btnCert.addEventListener('click', () => void baixarCertificado(ins.id, btnCert));
        acoes.appendChild(btnCert);
      } else if (!ins.presente) {
        const btnCancelar = document.createElement('button');
        btnCancelar.type = 'button';
        btnCancelar.className = 'btn-perigo';
        btnCancelar.textContent = 'Cancelar inscrição';
        btnCancelar.addEventListener('click', () => void cancelar(ins.id));
        acoes.appendChild(btnCancelar);
      }
    }

    card.append(info, acoes);
    elListaMinhas.appendChild(card);
  }
}

async function carregarTudo() {
  try {
    const { usuario } = await api('/api/auth/me');
    estado.usuario = usuario;
  } catch {
    estado.usuario = null;
    estado.minhasInscricoes = [];
  }

  const { atividades } = await api('/api/atividades').catch(() => ({ atividades: [] }));
  estado.atividades = atividades;

  if (estado.usuario) {
    const { inscricoes } = await api('/api/inscricoes/minhas').catch(() => ({ inscricoes: [] }));
    estado.minhasInscricoes = inscricoes;
  }

  renderizarPerfil();
  renderizarAtividades();
  renderizarMinhasInscricoes();
}

async function inscrever(atividadeId) {
  limparMensagem();
  try {
    await api('/api/inscricoes', {
      method: 'POST',
      body: JSON.stringify({ atividadeId }),
    });
    mostrarMensagem('Inscrição confirmada com sucesso!');
    await carregarTudo();
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
}

async function cancelar(inscricaoId) {
  limparMensagem();
  try {
    await api(`/api/inscricoes/${encodeURIComponent(inscricaoId)}/cancelar`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    mostrarMensagem('Inscrição cancelada e vaga liberada.');
    await carregarTudo();
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
}

function extrairNomeArquivo(cabecalho, fallback) {
  const match = /filename="?([^"]+)"?/i.exec(cabecalho || '');
  return match?.[1] || fallback;
}

async function baixarPdfAutenticado(url, fallbackNomeArquivo, mensagemSucesso, botao) {
  limparMensagem();
  const textoOriginal = botao.textContent;
  botao.disabled = true;
  botao.textContent = 'Gerando PDF...';

  try {
    const resp = await fetch(url, {
      credentials: 'same-origin',
    });
    if (!resp.ok) {
      const dados = await resp.json().catch(() => ({}));
      throw new Error(dados?.erro?.mensagem || `Erro HTTP ${resp.status}`);
    }

    const blob = await resp.blob();
    const objetoUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objetoUrl;
    link.download = extrairNomeArquivo(
      resp.headers.get('Content-Disposition'),
      fallbackNomeArquivo,
    );
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objetoUrl);
    mostrarMensagem(mensagemSucesso);
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  } finally {
    botao.disabled = false;
    botao.textContent = textoOriginal;
  }
}

async function baixarCertificado(inscricaoId, botao) {
  await baixarPdfAutenticado(
    `/api/inscricoes/${encodeURIComponent(inscricaoId)}/certificado`,
    `certificado-${inscricaoId.slice(0, 8)}.pdf`,
    'Certificado em PDF gerado com sucesso.',
    botao,
  );
}

async function baixarCertificadoConsolidado(botao) {
  const prefixoUsuario = (estado.usuario?.id || 'participante').slice(0, 8);
  await baixarPdfAutenticado(
    '/api/inscricoes/certificado-consolidado',
    `certificado-consolidado-${prefixoUsuario}.pdf`,
    'Certificado consolidado em PDF gerado com sucesso.',
    botao,
  );
}

tabEntrar.addEventListener('click', () => selecionarAba('entrar'));
tabCadastro.addEventListener('click', () => selecionarAba('cadastro'));
tabVerificar.addEventListener('click', () => selecionarAba('verificar'));

btnGerarCpfFicticio.addEventListener('click', async () => {
  const cpfGerado = gerarCpfFicticioFormatado();
  inputCadastroCpf.value = cpfGerado;
  let copiado = false;
  if (navigator.clipboard?.writeText) {
    copiado = await navigator.clipboard
      .writeText(cpfGerado)
      .then(() => true)
      .catch(() => false);
  }
  dicaCpfFicticio.textContent = copiado
    ? `CPF fictício gerado e copiado (${cpfGerado}) — use este número para entrar depois.`
    : `CPF fictício gerado (${cpfGerado}) — guarde este número para entrar depois.`;
  dicaCpfFicticio.classList.remove('oculto');
});

formLogin.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  limparMensagem();
  const fd = new FormData(formLogin);
  try {
    await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        cpf: String(fd.get('cpf') || ''),
        senha: String(fd.get('senha') || ''),
      }),
    });
    formLogin.reset();
    mostrarMensagem('Sessão iniciada com sucesso.');
    await carregarTudo();
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
});

formCadastro.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  limparMensagem();
  const fd = new FormData(formCadastro);
  const cpfInformado = String(fd.get('cpf') || '');
  try {
    const dados = await api('/api/auth/cadastro', {
      method: 'POST',
      body: JSON.stringify({
        nome: String(fd.get('nome') || ''),
        email: String(fd.get('email') || ''),
        cpf: cpfInformado,
        senha: String(fd.get('senha') || ''),
      }),
    });
    formCadastro.reset();
    dicaCpfFicticio.classList.add('oculto');
    const campoLoginCpf = formLogin.elements.namedItem('cpf');
    if (campoLoginCpf) {
      campoLoginCpf.value = cpfInformado;
    }
    mostrarMensagem(dados.mensagem);
    mostrarSandbox(dados.sandboxVerificacao);
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
});

formVerificar.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  limparMensagem();
  const fd = new FormData(formVerificar);
  try {
    const dados = await api('/api/auth/verificar-email', {
      method: 'POST',
      body: JSON.stringify({ token: String(fd.get('token') || '') }),
    });
    formVerificar.reset();
    mostrarMensagem(dados.mensagem);
    selecionarAba('entrar');
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
});

formReenviar.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  limparMensagem();
  const fd = new FormData(formReenviar);
  try {
    const dados = await api('/api/auth/reenviar-verificacao', {
      method: 'POST',
      body: JSON.stringify({
        cpf: String(fd.get('cpf') || ''),
        senha: String(fd.get('senha') || ''),
      }),
    });
    formReenviar.reset();
    mostrarMensagem(dados.mensagem);
    mostrarSandbox(dados.sandboxVerificacao);
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
});

elBtnSair.addEventListener('click', async () => {
  await api('/api/auth/logout', { method: 'POST', body: '{}' }).catch(() => undefined);
  estado.usuario = null;
  estado.minhasInscricoes = [];
  mostrarMensagem('Você saiu da sua conta.');
  await carregarTudo();
});

btnEditarNome.addEventListener('click', () => {
  if (!estado.usuario) return;
  inputEditarNome.value = estado.usuario.nome;
  formEditarNome.classList.remove('oculto');
  inputEditarNome.focus();
  inputEditarNome.select();
});

btnCancelarEditarNome.addEventListener('click', () => {
  formEditarNome.classList.add('oculto');
});

formEditarNome.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  limparMensagem();
  const fd = new FormData(formEditarNome);
  try {
    const dados = await api('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify({ nome: String(fd.get('nome') || '') }),
    });
    formEditarNome.classList.add('oculto');
    mostrarMensagem(dados.mensagem || 'Nome atualizado com sucesso.');
    await carregarTudo();
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
});

btnCertConsolidado.addEventListener('click', () => {
  void baixarCertificadoConsolidado(btnCertConsolidado);
});

document.getElementById('btn-atualizar-atividades').addEventListener('click', () => void carregarTudo());

void carregarTudo();
