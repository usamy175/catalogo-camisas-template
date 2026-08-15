/* Comportamentos do catalogo demonstrativo. */
/* ================================================================
   LISTA DE COMPRAS (múltiplos itens)
   ================================================================ */
var listaCompras = [];
var proximoUid = 1;
var ultimoTotalLista = 0;
var cupomAplicado = null;

/* ---- Renderizar produtos ---- */
function renderizarProdutos() {
  var grid = document.getElementById('produtosGrid');

  produtos.forEach(function(p) {
    var tamUnicos = p.tamanhos.filter(function(t, i, arr) { return arr.indexOf(t) === i; });

    /* ---- Monta lista de fotos para o lightbox (frente + verso + extras) ---- */
    var lbImgs = [];
    if (p.img)      lbImgs.push({ src: p.img,      label: 'Frente' });
    if (p.imgVerso) lbImgs.push({ src: p.imgVerso,  label: 'Verso'  });
    if (p.fotosExtras && p.fotosExtras.length > 0) {
      p.fotosExtras.forEach(function(src, i) {
        lbImgs.push({ src: src, label: 'Foto ' + (i + 3) });
      });
    }

    /* ---- Área de imagem do CARD — usa sempre a capa ---- */
    var temCapa = p.capa && p.capa !== '';
    var lbAttr  = lbImgs.length > 0
      ? ' onclick="abrirLightboxProd(' + p.id + ', 0)" style="cursor:zoom-in;" title="Clique para ver mais fotos"'
      : '';

    var imgAreaHtml;
    if (temCapa) {
      imgAreaHtml =
        '<div class="produto-img"' + lbAttr + '>' +
          (p.estoqueBaixo ? '<div class="produto-estoque-tag">&#9888; Últimas unidades</div>' : '') +
          '<div class="foto-lado unica" style="background-image:url(' + p.capa + ');"></div>' +
          (lbImgs.length > 0
            ? '<div class="foto-lupa-hint">&#128269; Ver fotos</div>'
            : '') +
        '</div>';
    } else {
      imgAreaHtml =
        '<div class="produto-img" style="background:' + p.bg + ';display:flex;align-items:center;justify-content:center;">' +
          (p.estoqueBaixo ? '<div class="produto-estoque-tag">&#9888; Últimas unidades</div>' : '') +
          '<div style="position:relative;z-index:2;font-family:\'Playfair Display\',serif;font-size:1.4rem;font-weight:700;color:var(--amarelo);text-align:center;padding:1rem;">' +
            p.label + '<br><small style="font-size:0.7rem;opacity:0.7;">' + p.sublabel + '</small>' +
          '</div>' +
        '</div>';
    }

    /* ---- Bloco de preço ---- */
    var precoHtml;
    if (p.preco > 0) {
      var riscado = p.precoOriginal > 0
        ? '<span class="preco-original">R$ ' + p.precoOriginal.toFixed(2).replace('.', ',') + '</span>'
        : '';
      precoHtml =
        '<div class="produto-preco">' +
          riscado +
          '<span class="preco-atual">R$ ' + p.preco.toFixed(2).replace('.', ',') + '<small>valor demonstrativo</small></span>' +
        '</div>';
    } else {
      precoHtml =
        '<div class="produto-preco">' +
          '<span style="font-size:1rem;font-weight:600;color:rgba(245,200,0,0.7);">Consulte o preço</span>' +
        '</div>';
    }

    /* ---- Monta card ---- */
    var card = document.createElement('div');
    card.className = 'produto-card';
    card.innerHTML =
      imgAreaHtml +
      '<div class="produto-info">' +
        '<h4>' + p.nome + '</h4>' +
        '<p class="produto-desc">' + p.desc + '</p>' +
        precoHtml +
        '<div class="tamanho-label">Selecione o tamanho</div>' +
        '<div class="tamanhos" id="tam-' + p.id + '">' +
          tamUnicos.map(function(t) {
            return '<button class="tamanho-btn" type="button" onclick="selecionarTamanho(' + p.id + ',\'' + t + '\',this)">' + t + '</button>';
          }).join('') +
        '</div>' +
        '<p class="aviso-tamanho" id="aviso-' + p.id + '">&#9888; Selecione um tamanho antes de continuar.</p>' +
        '<button class="btn-pedir-contato" type="button" onclick="pedirContatoTeste(' + p.id + ')">' +
          contactSvg() + 'Solicitar informacoes' +
        '</button>' +
        '<button class="btn-add-lista" type="button" onclick="adicionarLista(' + p.id + ')">+ Adicionar à lista</button>' +
      '</div>';

    grid.appendChild(card);
  });
}

/* ---- Icone generico de contato ---- */
function contactSvg() {
  return '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style="width:18px;height:18px;fill:currentColor;flex-shrink:0;margin-right:6px;"><path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm0 2v.3l8 5 8-5V7H4zm16 10V9.7l-7.47 4.67a1 1 0 0 1-1.06 0L4 9.7V17h16z"/></svg>';
}

function abrirContato(mensagem) {
  if (!CONTACT_URL) {
    alert(CONTACT_DISABLED_MESSAGE);
    return;
  }
  var destino = CONTACT_URL.replace('{mensagem}', encodeURIComponent(mensagem || ''));
  window.open(destino, '_blank', 'noopener,noreferrer');
}

/* ---- Selecionar tamanho ---- */
function selecionarTamanho(prodId, tamanho, btn) {
  var grupo = document.getElementById('tam-' + prodId);
  var jaAtivo = btn.classList.contains('ativo');
  grupo.querySelectorAll('.tamanho-btn').forEach(function(b) { b.classList.remove('ativo'); });
  if (!jaAtivo) {
    btn.classList.add('ativo');
    document.getElementById('aviso-' + prodId).style.display = 'none';
  }
}

function getTamanho(prodId) {
  var grupo = document.getElementById('tam-' + prodId);
  var ativo = grupo ? grupo.querySelector('.tamanho-btn.ativo') : null;
  return ativo ? ativo.textContent.trim() : null;
}

/* ---- Pedido direto (um item) ---- */
function pedirContatoTeste(prodId) {
  var tamanho = getTamanho(prodId);
  if (!tamanho) { document.getElementById('aviso-' + prodId).style.display = 'block'; return; }
  var prod = produtos.find(function(p) { return p.id === prodId; });
  var msg =
    '*Catalogo demonstrativo*\n\nOla! Tenho interesse em:\n\n' +
    '• ' + prod.nome + ' — Tamanho *' + tamanho + '*\n\n' +
    'Pode me ajudar a finalizar o pedido?';
  abrirContato(msg);
}

/* ---- Adicionar à lista ---- */
function adicionarLista(prodId) {
  var tamanho = getTamanho(prodId);
  if (!tamanho) { document.getElementById('aviso-' + prodId).style.display = 'block'; return; }
  var prod = produtos.find(function(p) { return p.id === prodId; });
  listaCompras.push({ uid: proximoUid++, prodId: prodId, nome: prod.nome, tamanho: tamanho, tipo: 'camisa' });
  atualizarBarra();

  /* Desmarca o tamanho selecionado */
  var grupo = document.getElementById('tam-' + prodId);
  if (grupo) grupo.querySelectorAll('.tamanho-btn').forEach(function(b) { b.classList.remove('ativo'); });

  /* Feedback no botão */
  var info = document.getElementById('tam-' + prodId).closest('.produto-info');
  var btn  = info ? info.querySelector('.btn-add-lista') : null;
  if (btn) {
    var orig = btn.textContent;
    btn.textContent = '✅ Adicionado!';
    btn.style.borderColor = 'var(--amarelo)';
    btn.style.background  = 'rgba(245,200,0,0.12)';
    setTimeout(function() { btn.textContent = orig; btn.style.borderColor = ''; btn.style.background = ''; }, 1400);
  }
}

/* ---- Remover da lista ---- */
function removerDaLista(uid) {
  listaCompras = listaCompras.filter(function(i) { return i.uid !== uid; });
  atualizarBarra();
}

/* ---- Limpar lista ---- */
function limparLista() {
  listaCompras = [];
  cupomAplicado = null;
  limparCupomVisual();
  atualizarBarra();
}

/* ---- Abrir/fechar barra ---- */
function toggleBarra() {
  document.getElementById('barraPedido').classList.toggle('expandida');
}

/* ---- Menu mobile ---- */
function setMenuMobile(aberto) {
  var painel = document.getElementById('menuMobile');
  var botao  = document.querySelector('.menu-mobile-toggle');
  document.body.classList.toggle('menu-mobile-aberto', aberto);
  if (painel) painel.setAttribute('aria-hidden', aberto ? 'false' : 'true');
  if (botao) {
    botao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  }
}

function toggleMenuMobile() {
  setMenuMobile(!document.body.classList.contains('menu-mobile-aberto'));
}

function fecharMenuMobile() {
  setMenuMobile(false);
}

function itemEhCamisa(item) {
  if (item.tipo) return item.tipo === 'camisa';
  return !!produtos.find(function(p) { return p.id === item.prodId; });
}

/* ---- Cupom ---- */
function normalizarCupom(codigo) {
  return (codigo || '').trim().toUpperCase();
}

function buscarCupom(codigo) {
  var codigoNormalizado = normalizarCupom(codigo);
  if (!codigoNormalizado) return null;
  return cupons.find(function(c) {
    return c.ativo !== false && normalizarCupom(c.codigo) === codigoNormalizado;
  }) || null;
}

function setCupomFeedback(mensagem, tipo) {
  var feedback = document.getElementById('cupomFeedback');
  if (!feedback) return;
  feedback.textContent = mensagem || '';
  feedback.className = 'cupom-feedback' + (tipo ? ' ' + tipo : '');
}

function limparCupomVisual() {
  var input = document.getElementById('cupomInput');
  if (input) input.value = '';
  setCupomFeedback('', '');
}

function validarCupom() {
  var input = document.getElementById('cupomInput');
  if (!input) return;
  var codigo = normalizarCupom(input.value);

  if (!codigo) {
    cupomAplicado = null;
    setCupomFeedback('Digite um cupom para validar.', 'erro');
    return;
  }

  var cupom = buscarCupom(codigo);
  if (!cupom) {
    cupomAplicado = null;
    setCupomFeedback('Cupom inválido ou indisponível.', 'erro');
    return;
  }

  cupomAplicado = cupom;
  input.value = cupom.codigo;
  setCupomFeedback('Cupom aplicado: ' + cupom.codigo + ' — ' + cupom.descricao, 'ok');
}

function iniciarCupom() {
  var input = document.getElementById('cupomInput');
  var botao = document.getElementById('cupomAplicarBtn');
  if (!input) return;
  if (botao) {
    botao.addEventListener('click', function(e) {
      e.preventDefault();
      validarCupom();
    });
    botao.addEventListener('touchend', function(e) {
      e.preventDefault();
      validarCupom();
    }, { passive: false });
  }
  input.addEventListener('input', function() {
    if (cupomAplicado && normalizarCupom(input.value) !== normalizarCupom(cupomAplicado.codigo)) {
      cupomAplicado = null;
      setCupomFeedback('', '');
    }
  });
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      validarCupom();
    }
  });
}

/* ---- Atualizar barra ---- */
function atualizarBarra() {
  var barra    = document.getElementById('barraPedido');
  var contador = document.getElementById('barraContador');
  var itensEl  = document.getElementById('barraItens');

  contador.textContent = listaCompras.length;

  if (listaCompras.length > 0) {
    barra.classList.add('visivel');
    if (listaCompras.length > ultimoTotalLista) {
      barra.classList.remove('item-adicionado');
      void barra.offsetWidth;
      barra.classList.add('item-adicionado');
    }
  } else {
    barra.classList.remove('visivel', 'expandida', 'item-adicionado');
    cupomAplicado = null;
    limparCupomVisual();
  }
  ultimoTotalLista = listaCompras.length;

  var html = listaCompras.map(function(item) {
    var detalhe = itemEhCamisa(item)
      ? 'Tamanho ' + item.tamanho
      : 'Cor ' + item.tamanho;
    return '<div class="barra-item">' +
      '<div class="barra-item-nome">' + item.nome + '<br><span>' + detalhe + '</span></div>' +
      '<button class="barra-item-remover" type="button" aria-label="Remover item da lista" onclick="removerDaLista(' + item.uid + ')">✕</button>' +
    '</div>';
  }).join('');

  itensEl.innerHTML = html;
}

/* ---- Finalizar lista no canal configurado ---- */
function finalizarLista() {
  if (listaCompras.length === 0) return;
  var linhas = listaCompras.map(function(item, i) {
    var detalhe = itemEhCamisa(item) ? 'Tamanho' : 'Cor';
    return (i + 1) + '. ' + item.nome + ' — ' + detalhe + ' *' + item.tamanho + '*';
  }).join('\n');

  var linhaCupom = cupomAplicado
    ? '\n• Cupom aplicado: *' + cupomAplicado.codigo + '* — ' + cupomAplicado.descricao
    : '';

  var msg =
    '*Catalogo demonstrativo*\n\nOla! Gostaria de solicitar informacoes sobre:\n\n' +
    linhas + linhaCupom + '\n\nPode me ajudar?';
  abrirContato(msg);
}

/* ---- FAQ ---- */
function toggleFaq(btn) {
  var item = btn.closest('.faq-item');
  var estaAberto = item.classList.contains('aberto');
  document.querySelectorAll('.faq-item.aberto').forEach(function(el) { el.classList.remove('aberto'); });
  if (!estaAberto) item.classList.add('aberto');
}

/* ================================================================
   LIGHTBOX — AMPLIAÇÃO DE FOTOS DE PRODUTO
   ================================================================ */
var lightboxImagens = [];
var lightboxIndex   = 0;

/* Chamada segura — busca as fotos pelo id do produto */
function abrirLightboxProd(prodId, index) {
  var prod = produtos.find(function(p) { return p.id === prodId; });
  if (!prod) return;
  var imgs = [];
  if (prod.img)      imgs.push({ src: prod.img,      label: 'Frente' });
  if (prod.imgVerso) imgs.push({ src: prod.imgVerso,  label: 'Verso'  });
  if (prod.fotosExtras && prod.fotosExtras.length > 0) {
    prod.fotosExtras.forEach(function(src, i) {
      imgs.push({ src: src, label: 'Foto ' + (i + 3) });
    });
  }
  if (imgs.length === 0) return;
  abrirLightbox(imgs, index);
}

function abrirLightbox(imagens, index) {
  lightboxImagens = imagens;
  lightboxIndex   = index;
  _atualizarLightbox();
  document.getElementById('lightboxOverlay').classList.add('aberto');
  document.body.style.overflow = 'hidden';
}

function fecharLightbox(evt) {
  /* Fecha só se clicou no overlay ou no botão fechar (não na imagem) */
  if (evt && evt.target !== document.getElementById('lightboxOverlay') &&
      !evt.currentTarget.classList.contains('lightbox-fechar')) return;
  document.getElementById('lightboxOverlay').classList.remove('aberto');
  document.body.style.overflow = '';
}

function navLightbox(dir, evt) {
  if (evt) evt.stopPropagation();
  lightboxIndex = (lightboxIndex + dir + lightboxImagens.length) % lightboxImagens.length;
  _atualizarLightbox();
}

function _atualizarLightbox() {
  var img  = document.getElementById('lightboxImg');
  var info = document.getElementById('lightboxInfo');
  img.src  = lightboxImagens[lightboxIndex].src;
  img.alt  = lightboxImagens[lightboxIndex].label || '';
  info.textContent = lightboxImagens.length > 1
    ? (lightboxIndex + 1) + ' / ' + lightboxImagens.length + (lightboxImagens[lightboxIndex].label ? '  —  ' + lightboxImagens[lightboxIndex].label : '')
    : (lightboxImagens[lightboxIndex].label || '');
  /* Esconde setas se só tem 1 imagem */
  var prev = document.querySelector('.lightbox-prev');
  var next = document.querySelector('.lightbox-next');
  var s = lightboxImagens.length > 1 ? '' : 'none';
  prev.style.display = s;
  next.style.display = s;
}

/* Fecha com ESC */
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    document.getElementById('lightboxOverlay').classList.remove('aberto');
    document.body.style.overflow = '';
    fecharMenuMobile();
  }
  if (e.key === 'ArrowRight') navLightbox(1);
  if (e.key === 'ArrowLeft')  navLightbox(-1);
});

/* ================================================================
   CARROSSEL DE CONFIANÇA (mobile only)
   ================================================================ */
var confiancaAtual = 0;

function irSlideConfianca(index) {
  var grid = document.getElementById('confiancaGrid');
  var dots = document.querySelectorAll('.confianca-dot');
  if (!grid) return;
  confiancaAtual = index;
  /* Scroll nativo para o card correspondente */
  var cards = grid.querySelectorAll('.confianca-card');
  if (cards[index]) {
    cards[index].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
  dots.forEach(function(d, i) {
    d.classList.toggle('ativo', i === index);
  });
}

/* Atualiza dot ativo ao scrollar */
(function() {
  var grid = document.getElementById('confiancaGrid');
  if (!grid) return;
  grid.addEventListener('scroll', function() {
    var cards = grid.querySelectorAll('.confianca-card');
    var idx = 0;
    var minDist = Infinity;
    cards.forEach(function(card, i) {
      var dist = Math.abs(card.getBoundingClientRect().left - grid.getBoundingClientRect().left);
      if (dist < minDist) { minDist = dist; idx = i; }
    });
    confiancaAtual = idx;
    document.querySelectorAll('.confianca-dot').forEach(function(d, i) {
      d.classList.toggle('ativo', i === idx);
    });
  }, { passive: true });
})();

/* ================================================================
   CARROSSEL DIFERENCIAIS (mobile — scroll snap + dots)
   Mesmo padrão da confiança
   ================================================================ */
function iniciarFeatsDots() {
  var grid  = document.getElementById('featsGrid');
  var dotsW = document.getElementById('featsDots');
  if (!grid || !dotsW || window.innerWidth > 480) return;

  var cards = grid.querySelectorAll('.feat-card');
  cards.forEach(function(_, i) {
    var d = document.createElement('button');
    d.className = 'feats-dot' + (i === 0 ? ' ativo' : '');
    d.setAttribute('aria-label', 'Card ' + (i+1));
    d.onclick = function() {
      cards[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    };
    dotsW.appendChild(d);
  });

  grid.addEventListener('scroll', function() {
    var idx = Math.round(grid.scrollLeft / (grid.offsetWidth * 0.82));
    document.querySelectorAll('.feats-dot').forEach(function(d, i) {
      d.classList.toggle('ativo', i === idx);
    });
  }, { passive: true });
}

/* ---- Renderizar copos ---- */
function renderizarCopos() {
  var grid = document.getElementById('coposGrid');
  if (!grid) return;

  copos.forEach(function(p) {
    var temVerso  = p.imgVerso && p.imgVerso !== '';
    var temFrente = p.img && p.img !== '';

    /* Monta lista de imagens para lightbox */
    var lbImgs = [];
    if (temFrente)  lbImgs.push({ src: p.img,      label: 'Frente' });
    if (temVerso)   lbImgs.push({ src: p.imgVerso,  label: 'Detalhe' });
    if (p.fotosExtras && p.fotosExtras.length > 0) {
      p.fotosExtras.forEach(function(src, i) {
        lbImgs.push({ src: src, label: 'Foto ' + (i + 3) });
      });
    }

    /* Área de imagem — mesmo padrão das camisas */
    var lbAttr = lbImgs.length > 0
      ? ' onclick="abrirLightboxCopo(' + p.id + ', 0)" style="cursor:zoom-in;" title="Clique para ampliar"'
      : '';

    var imgAreaHtml;
    if (temFrente && temVerso) {
      imgAreaHtml =
        '<div class="produto-img"' + lbAttr + '>' +
          (p.estoqueBaixo ? '<div class="produto-estoque-tag">&#9888; Últimas unidades</div>' : '') +
          '<div class="foto-divisor"></div>' +
          '<div class="foto-lado" style="background-image:url(' + p.img + ');">' +
            '<div class="foto-lado-label">Frente</div>' +
          '</div>' +
          '<div class="foto-lado" style="background-image:url(' + p.imgVerso + ');">' +
            '<div class="foto-lado-label">Detalhe</div>' +
          '</div>' +
        '</div>';
    } else if (temFrente) {
      imgAreaHtml =
        '<div class="produto-img"' + lbAttr + '>' +
          (p.estoqueBaixo ? '<div class="produto-estoque-tag">&#9888; Últimas unidades</div>' : '') +
          '<div class="foto-lado unica" style="background-image:url(' + p.img + ');"></div>' +
        '</div>';
    } else {
      imgAreaHtml =
        '<div class="produto-img" style="background:' + p.bg + ';display:flex;align-items:center;justify-content:center;">' +
          (p.estoqueBaixo ? '<div class="produto-estoque-tag">&#9888; Últimas unidades</div>' : '') +
          '<div style="position:relative;z-index:2;font-family:\'Playfair Display\',serif;font-size:1.4rem;font-weight:700;color:var(--amarelo);text-align:center;padding:1rem;">' +
            p.label + '<br><small style="font-size:0.7rem;opacity:0.7;">' + p.sublabel + '</small>' +
          '</div>' +
        '</div>';
    }

    /* Preço */
    var precoHtml;
    if (p.preco > 0) {
      var riscado = p.precoOriginal > 0
        ? '<span class="preco-original">R$ ' + p.precoOriginal.toFixed(2).replace('.', ',') + '</span>'
        : '';
      precoHtml = '<div class="produto-preco">' + riscado +
        '<span class="preco-atual">R$ ' + p.preco.toFixed(2).replace('.', ',') + '<small>valor demonstrativo</small></span></div>';
    } else {
      precoHtml = '<div class="produto-preco"><span style="font-size:1rem;font-weight:600;color:rgba(245,200,0,0.7);">Consulte o preço</span></div>';
    }

    /* Botões de cor — mesmo visual dos botões de tamanho */
    var coresHtml = p.cores.map(function(cor) {
      return '<button class="tamanho-btn" type="button" onclick="selecionarCorCopo(' + p.id + ',\'' + cor + '\',this)">' + cor + '</button>';
    }).join('');

    var card = document.createElement('div');
    card.className = 'produto-card';
    card.innerHTML =
      imgAreaHtml +
      /* SEM banner de brinde */
      '<div class="produto-info">' +
        '<h4>' + p.nome + '</h4>' +
        '<p class="produto-desc">' + p.desc + '</p>' +
        precoHtml +
        '<div class="tamanho-label">Selecione a cor</div>' +
        '<div class="tamanhos" id="cor-' + p.id + '">' + coresHtml + '</div>' +
        '<p class="aviso-tamanho" id="aviso-copo-' + p.id + '">&#9888; Selecione uma cor antes de continuar.</p>' +
        '<button class="btn-pedir-contato" type="button" onclick="pedirCopo(' + p.id + ')">' +
          contactSvg() + 'Solicitar informacoes' +
        '</button>' +
        '<button class="btn-add-lista" type="button" onclick="adicionarCopo(' + p.id + ')">+ Adicionar à lista</button>' +
      '</div>';

    grid.appendChild(card);
  });
}

/* ---- Selecionar cor do copo ---- */
function selecionarCorCopo(prodId, cor, btn) {
  var grupo = document.getElementById('cor-' + prodId);
  var jaAtivo = btn.classList.contains('ativo');
  grupo.querySelectorAll('.tamanho-btn').forEach(function(b) { b.classList.remove('ativo'); });
  if (!jaAtivo) {
    btn.classList.add('ativo');
    document.getElementById('aviso-copo-' + prodId).style.display = 'none';
  }
}

function getCorCopo(prodId) {
  var grupo = document.getElementById('cor-' + prodId);
  var ativo = grupo ? grupo.querySelector('.tamanho-btn.ativo') : null;
  return ativo ? ativo.textContent.trim() : null;
}

/* ---- Pedido direto do copo ---- */
function pedirCopo(prodId) {
  var cor = getCorCopo(prodId);
  if (!cor) { document.getElementById('aviso-copo-' + prodId).style.display = 'block'; return; }
  var prod = copos.find(function(p) { return p.id === prodId; });
  var msg =
    '*Catalogo demonstrativo*\n\nOla! Tenho interesse em:\n\n' +
    '• ' + prod.nome + ' — Cor *' + cor + '*\n\n' +
    'Pode me ajudar a finalizar o pedido?';
  abrirContato(msg);
}

/* ---- Adicionar copo à lista múltipla ---- */
function adicionarCopo(prodId) {
  var cor = getCorCopo(prodId);
  if (!cor) { document.getElementById('aviso-copo-' + prodId).style.display = 'block'; return; }
  var prod = copos.find(function(p) { return p.id === prodId; });
  listaCompras.push({ uid: proximoUid++, prodId: prodId, nome: prod.nome, tamanho: cor, tipo: 'copo' });
  atualizarBarra();

  /* Desmarca a cor selecionada */
  var grupo = document.getElementById('cor-' + prodId);
  if (grupo) grupo.querySelectorAll('.tamanho-btn').forEach(function(b) { b.classList.remove('ativo'); });

  var info = document.getElementById('cor-' + prodId).closest('.produto-info');
  var btn  = info ? info.querySelector('.btn-add-lista') : null;
  if (btn) {
    var orig = btn.textContent;
    btn.textContent = 'Adicionado!';
    btn.style.borderColor = 'var(--amarelo)';
    btn.style.background  = 'rgba(245,200,0,0.12)';
    setTimeout(function() { btn.textContent = orig; btn.style.borderColor = ''; btn.style.background = ''; }, 1400);
  }
}

/* ---- Lightbox para copos ---- */
function abrirLightboxCopo(prodId, index) {
  var prod = copos.find(function(p) { return p.id === prodId; });
  if (!prod) return;
  var imgs = [];
  if (prod.img)      imgs.push({ src: prod.img,      label: 'Frente' });
  if (prod.imgVerso) imgs.push({ src: prod.imgVerso,  label: 'Detalhe' });
  if (prod.fotosExtras && prod.fotosExtras.length > 0) {
    prod.fotosExtras.forEach(function(src, i) {
      imgs.push({ src: src, label: 'Foto ' + (i + 3) });
    });
  }
  if (imgs.length === 0) return;
  abrirLightbox(imgs, index);
}

/* ================================================================
   ANIMAÇÕES DE ENTRADA — leves e progressivas
   ================================================================ */
function iniciarAnimacoesVenda() {
  var seletores = [
    '.section-produtos h2',
    '.section-produtos .section-sub',
    '.section-copos h2',
    '.section-copos .section-sub',
    '.produto-card',
    '.urgencia-item',
    '.section-feats h2',
    '.feat-card',
    '.section-confianca h2',
    '.confianca-card',
    '.section-cta h2',
    '.section-cta p',
    '.section-cta .btn-contato',
    '.faq-item',
    'footer > *'
  ].join(',');

  var elementos = Array.prototype.slice.call(document.querySelectorAll(seletores));
  var reduzirMovimento = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function limpar(el) {
    el.classList.remove('animar-entrada', 'animar-visivel');
    el.style.removeProperty('--animar-delay');
  }

  if (reduzirMovimento) {
    elementos.forEach(limpar);
    return;
  }

  elementos.forEach(function(el, i) {
    el.classList.add('animar-entrada');
    el.style.setProperty('--animar-delay', ((i % 4) * 0.07) + 's');
    el.addEventListener('animationend', function() { limpar(el); }, { once: true });
  });

  if (!('IntersectionObserver' in window)) {
    elementos.forEach(function(el) { el.classList.add('animar-visivel'); });
    return;
  }

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('animar-visivel');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });

  elementos.forEach(function(el) { observer.observe(el); });
}

/* ---- Init ---- */
/* ================================================================
   IMAGENS DO HERO — desktop vs mobile
   Lê data-desktop e data-mobile de cada slide e aplica
   a imagem correta conforme a largura da tela.
   ================================================================ */
function aplicarImagensHero() {
  var slides = document.querySelectorAll('.hero-slide');
  var isMobile = window.innerWidth <= 480;
  slides.forEach(function(slide) {
    var src = isMobile
      ? (slide.dataset.mobile || slide.dataset.desktop)
      : slide.dataset.desktop;
    if (src) slide.style.backgroundImage = "url('" + src + "')";
  });
}

/* Aplica ao carregar e ao redimensionar */
aplicarImagensHero();
window.addEventListener('resize', aplicarImagensHero);

/* ================================================================
   SCROLL SUAVE — links de âncora
   ================================================================ */
(function() {
  document.querySelectorAll('a[href^="#"]').forEach(function(a) {
    a.addEventListener('click', function(e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
        if (this.closest('.menu-mobile-painel')) fecharMenuMobile();
      }
    });
  });
})();

/* Iniciar ícones Lucide */
document.addEventListener('DOMContentLoaded', function() {
  renderizarProdutos();
  renderizarCopos();
  iniciarFeatsDots();
  iniciarCupom();
  iniciarAnimacoesVenda();
  if (typeof lucide !== 'undefined') lucide.createIcons();
});

/* ---- Carrossel do Hero ---- */
let slideAtual = 0;

function irSlideHero(index) {
  const slides = document.querySelectorAll(".hero-slide");
  const dots = document.querySelectorAll(".hero-dot");

  slides.forEach(s => s.classList.remove("ativo"));
  dots.forEach(d => d.classList.remove("ativo"));

  if (slides[index]) slides[index].classList.add("ativo");
  if (dots[index])   dots[index].classList.add("ativo");

  slideAtual = index;
}

setInterval(() => {
  const slides = document.querySelectorAll(".hero-slide");
  if (slides.length === 0) return;
  slideAtual = (slideAtual + 1) % slides.length;
  irSlideHero(slideAtual);
}, 4000);
