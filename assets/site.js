const current = new URL(location.href);
const ko = (current.searchParams.get('lang') || 'en').startsWith('ko');
const choose = (en, kr) => ko ? kr : en;
document.documentElement.lang = choose('en', 'ko');
if (ko) {
  document.querySelectorAll('[data-ko]').forEach(el => el.textContent = el.dataset.ko);
  document.querySelector('nav').ariaLabel = '주요 메뉴';
  const menuButton = document.querySelector('.toggle');
  if (menuButton) menuButton.ariaLabel = '메뉴';
  document.querySelectorAll('[data-ko-href]').forEach(a => a.href = a.dataset.koHref);
  const description = document.querySelector('meta[name="description"][data-ko-content]');
  if (description) description.content = description.dataset.koContent;
  document.querySelector('.language span').textContent = 'EN';
  document.querySelector('.language').ariaLabel = 'Switch to English';
}
document.querySelectorAll('a[href^="./"],a[href^="../"]').forEach(a => {
  const target = new URL(a.href);
  if (!target.pathname.endsWith('/')) return;
  if (target.protocol === 'file:') target.pathname += 'index.html';
  if (current.searchParams.has('lang')) target.searchParams.set('lang', choose('en', 'ko'));
  a.href = target;
});
document.querySelector('.language').onclick = () => {
  const next = new URL(location.href);
  next.searchParams.set('lang', choose('ko','en'));
  location.assign(next);
};
const toggle = document.querySelector('.toggle');
if (toggle) {
  function menu(open) {
    toggle.setAttribute('aria-expanded',String(open));
    document.querySelector('nav').classList.toggle('visible',open);
  }
  toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', e => { if (!toggle.contains(e.target)) menu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      menu(false);
      toggle.focus();
    }
  });
}

const command = document.querySelector('#command');
if (command) {
  const codexHelp = document.querySelector('#codex-help');
  if (ko) {
    const readme = 'https://github.com/the-fabri/consortium/blob/main/README.ko.md';
    document.querySelector('[data-doc]').href = readme;
    codexHelp.querySelector('a').href = readme + '#codex';
  }

  function bindPicker(key, code, note, options, onSelect) {
    const buttons = document.querySelectorAll('[data-' + key + ']');
    for (const button of buttons) {
      button.onclick = () => {
        for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
        const selected = button.dataset[key];
        const [text, help] = options[selected];
        code.textContent = text;
        note.textContent = help;
        onSelect?.(selected);
      };
    }
  }

  const install = document.querySelector('#install-command');
  const installNote = document.querySelector('#install-note');
  bindPicker('install', install, installNote, {
    brew: [install.textContent, installNote.textContent],
    binstall: [
      'cargo binstall --git https://github.com/the-fabri/consortium.git --strategies crate-meta-data cstm',
      choose('Requires cargo-binstall. Downloads a prebuilt binary for macOS, Linux or Windows.',
        'cargo-binstall이 필요합니다. macOS, Linux, Windows용 실행 파일을 내려받습니다.')
    ],
    source: [
      'cargo install --locked --git https://github.com/the-fabri/consortium.git --tag v0.6.0 cstm',
      choose('Build v0.6.0 with Cargo and a C compiler. SQLite is bundled.',
        'Cargo와 C 컴파일러로 v0.6.0을 빌드합니다. SQLite는 실행 파일에 포함됩니다.')
    ]
  });

  const note = document.querySelector('#note');
  bindPicker('client', command, note, {
    all: [command.textContent, note.textContent],
    codex: ['cstm setup codex\ncstm daemon start\ncstm doctor',
      choose('Register the MCP tool and start the Codex worker.', 'MCP 도구를 등록하고 Codex 전달 데몬을 시작합니다.')],
    agy: ['cstm setup agy\ncstm doctor',
      choose('Install or refresh the skill and hooks, then reopen the conversation. For new members, the agent joins and starts listening in one background command.', '스킬과 훅을 설치하거나 갱신한 뒤 대화를 다시 여세요. 처음 참여할 때는 에이전트가 백그라운드 명령 하나로 가입과 실시간 수신을 함께 시작합니다.')],
    claude: ['cstm setup claude\ncstm doctor',
      choose('Install the skill and background hooks. Reopen Claude Code to load them. Bash commands may need approval.', '스킬과 백그라운드 훅을 설치합니다. Claude Code를 다시 열어 적용하세요. Bash 명령 실행에 승인이 필요할 수 있습니다.')]
  }, client => {
    codexHelp.hidden = client !== 'all' && client !== 'codex';
  });
}

const statusMessage = document.querySelector('#status');
if (statusMessage) {
  let toast;
  for (const button of document.querySelectorAll('.copy')) {
    if (ko) button.ariaLabel = '복사';
    button.onclick = async () => {
      const code = button.parentElement.querySelector('code');
      try {
        await navigator.clipboard.writeText(code.textContent);
        statusMessage.textContent = choose('Copied to clipboard', '클립보드에 복사했습니다.');
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(code);
        statusMessage.textContent = choose('Copy the selected text manually', '선택한 텍스트를 직접 복사하세요.');
      }
      clearTimeout(toast);
      toast = setTimeout(() => {statusMessage.textContent = '';}, 2200);
    };
  }
}
