// Two inbox reads captured by scripts/capture-demo.py. Switching the comparison
// only selects an existing receipt state. No request is sent to a host.
(() => {
  const timeline = document.querySelector('#timeline');
  const reads = recording.flat().filter(entry => entry.message);
  const buttons = document.querySelectorAll('[data-stage]');

  function text(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }

  for (const {message} of reads) {
    const item = document.createElement('li');
    const route = document.createElement('div');
    route.append(text('b', '@' + message.from), text('span', '→'), text('span', '@' + message.to));
    item.append(route, text('p', message.body), document.createElement('samp'));
    timeline.append(item);
  }

  function show(stage) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.stage === stage));
    }
    // The first DM was opened before the reply was sent.
    reads.forEach(({message, receipt}, i) => {
      const acknowledged = receipt[message.reply_to ? stage : 'after'];
      const badge = timeline.children[i].querySelector('samp');
      badge.classList.toggle('acknowledged', acknowledged);
      badge.textContent = acknowledged ? choose('ACK received', '수신 확인') : choose('No ACK yet', 'ACK 없음');
    });
  }
  for (const button of buttons) button.onclick = () => show(button.dataset.stage);
  show('before');
})();
