// Only play captured output. No commands are executed in the visitor's browser.
(() => {
  const el = selector => document.querySelector(selector);
  const play = el('#play');
  const prev = el('#prev');
  const next = el('#next');
  const frame = el('#frame');
  const route = el('.route');
  const labels = choose(
    ['Join', 'Send', 'Read', 'Reply', 'Read reply'],
    ['참여', '보내기', '읽기', '답장', '답장 확인']
  );
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let timer;
  let playing = false;

  function text(tag, value, style) {
    const node = document.createElement(tag);
    node.textContent = value;
    node.className = style;
    return node;
  }

  prev.ariaLabel = choose('Previous step', '이전 단계');
  next.ariaLabel = choose('Next step', '다음 단계');
  const timeline = labels.map((label, i) => {
    const segment = document.createElement('button');
    segment.ariaLabel = segment.title = (i + 1) + '. ' + label;
    segment.onclick = () => jump(i);
    el('.scrub').append(segment);
    return segment;
  });

  function render() {
    const entries = recording[index];
    const {actor, message} = entries[0];
    const sender = message?.from || actor;
    const joining = index === 0;
    route.dataset.flow = joining ? 'both' : sender;
    for (const peer of route.querySelectorAll('[data-peer]')) {
      peer.classList.toggle('active', joining || peer.dataset.peer === actor);
    }
    if (!joining && !reduced.matches) {
      const dot = el('.wire span');
      dot.getAnimations().forEach(a => a.cancel());
      dot.animate([{left:'0%'},{left:'100%'}], {
        duration: 800, easing: 'ease-in-out', direction: sender === 'reviewer' ? 'normal' : 'reverse'
      });
    }
    frame.replaceChildren();
    for (const entry of entries) {
      const line = text('div', '', 'event');
      line.append(text('code', '$ ' + entry.command, 'shell'));
      if (entry.message) {
        const m = entry.message;
        const id = '#' + m.id.slice(0,8) + (m.reply_to ? ' ↳ #' + m.reply_to.slice(0,8) : '');
        const result = text('div', id + '   @' + m.from + ' → @' + m.to, 'message');
        result.append(text('strong', m.body, 'body'));
        line.append(result);
      } else {
        line.append(text('samp', entry.output, 'response'));
      }
      frame.append(line);
    }
    if (!reduced.matches) {
      [...frame.children].forEach((line,i) => {
        line.animate([{opacity:0, transform:'translateY(4px)'},{opacity:1, transform:'none'}],
          {duration:200, delay:i*310, fill:'backwards'});
        line.lastChild.animate([{opacity:0},{opacity:1}], {duration:180, delay:i*310+200, fill:'backwards'});
      });
    }
    timeline.forEach((btn,i) => {
      btn.classList.toggle('past',i < index);
      if (i === index) btn.setAttribute('aria-current','step');
      else btn.removeAttribute('aria-current');
    });
    el('#step').textContent = (index+1) + ' / ' + recording.length + ' · ' + labels[index];
    prev.disabled = joining;
    next.disabled = index === recording.length - 1;
  }

  function controls() {
    el('#play span').textContent = playing ? choose('Pause','일시정지') :
      next.disabled ? choose('Replay','다시 보기') : choose('Play','재생');
    el('#play path').setAttribute('d',playing ? 'M3 2h4v12H3zM10 2h4v12h-4z' : 'M3 1v14l11-7z');
  }

  function stop() {
    clearTimeout(timer);
    playing = false;
    controls();
  }

  function schedule() {
    controls();
    timer = setTimeout(() => {
      index++;
      render();
      if (next.disabled) stop();
      else schedule();
    }, index ? 3400 : 4100);
  }

  function jump(i) {
    index = i;
    render();
    stop();
  }
  prev.onclick = () => jump(index - 1);
  next.onclick = () => jump(index + 1);
  play.onclick = () => {
    if (playing) {
      stop();
      return;
    }
    playing = true;
    if (next.disabled || index === 0) {
      index = next.disabled ? 0 : 1;
      render();
    }
    schedule();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) stop();
  });
  render();
  controls();
})();
