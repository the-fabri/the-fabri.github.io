const current = new URL(location.href);
const ko = (current.searchParams.get('lang') || 'en').startsWith('ko');
const choose = (en, kr) => ko ? kr : en;
document.documentElement.lang = choose('en', 'ko');
if (ko) {
  document.querySelectorAll('[data-ko]').forEach(el => el.textContent = el.dataset.ko);
  document.querySelector('nav').ariaLabel = '주요 메뉴';
  const menuButton = document.querySelector('.toggle');
  if (menuButton) menuButton.ariaLabel = '메뉴';
  document.title = document.body.classList.contains('product') ? 'Consortium · Fabri' : 'Fabri';
  document.querySelector('.language span').textContent = 'EN';
  document.querySelector('.language').ariaLabel = 'Switch to English';
}
document.querySelectorAll('a[href^="./"],a[href^="../"]').forEach(a => {
  const target = new URL(a.href);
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
  if (ko) document.querySelector('[data-doc]').href = 'https://github.com/the-fabri/consortium/blob/main/README.ko.md';
  const note = document.querySelector('#note');
  const clients = {
    all: [' --service', note.textContent],
    codex: [' codex --service', choose('Register the MCP tool and start the Codex worker. Without user systemd, omit --service and run cstm daemon start.', 'MCP 도구를 등록하고 전달 서비스를 시작합니다. 사용자 systemd가 없다면 --service를 빼고 cstm daemon start를 실행하세요.')],
    agy: [' agy', choose('Install the skill and hooks. After joining, allow the listener to start in the conversation.', '스킬과 훅을 설치합니다. 참여 후 해당 대화에서 리스너 실행 요청을 확인하세요.')],
    claude: [' claude', choose('Install the skill and background hooks. Reopen Claude Code to load them. Bash commands may need approval.', '스킬과 백그라운드 훅을 설치합니다. Claude Code를 다시 열어 적용하세요. Bash 명령 실행에 승인이 필요할 수 있습니다.')]
  };
  const buttons = document.querySelectorAll('[data-client]');
  for (const button of buttons) {
    button.onclick = () => {
      for (const b of buttons) b.setAttribute('aria-pressed',String(b===button));
      const [args, help] = clients[button.dataset.client];
      command.textContent = 'cstm setup'+args+'\ncstm doctor';
      note.textContent = help;
    };
  }
  const status = document.querySelector('#status');
  let toast;
  for (const button of document.querySelectorAll('.copy')) {
    if (ko) button.ariaLabel = '복사';
    button.onclick = async () => {
      const code = button.parentElement.querySelector('code');
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = choose('Copied to clipboard', '클립보드에 복사했습니다.');
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(code);
        status.textContent = choose('Copy the selected text manually', '선택한 텍스트를 직접 복사하세요.');
      }
      clearTimeout(toast);
      toast = setTimeout(() => {status.textContent = '';}, 2200);
    };
  }
}
