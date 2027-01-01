(function () {
  'use strict';
  var title = document.getElementById('title-screen');
  var scenarios = document.getElementById('scenario-screen');
  var start = document.getElementById('start-game');
  var back = document.getElementById('back-to-title');

  function render(moveFocus) {
    var selecting = location.hash === '#scenarios';
    title.hidden = selecting;
    scenarios.hidden = !selecting;
    if (selecting && window.COUP_TRILOGY) window.COUP_TRILOGY.mountMenu();
    if (moveFocus) {
      var heading = document.getElementById(selecting ? 'scenario-title' : 'game-title');
      heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  start.addEventListener('click', function () {
    history.pushState({ coupMenu: 'scenarios' }, '', '#scenarios');
    render(true);
  });
  back.addEventListener('click', function () {
    if (history.state && history.state.coupMenu === 'scenarios') {
      history.back();
    } else {
      history.replaceState(null, '', location.href.split('#')[0]);
      render(true);
    }
  });
  window.addEventListener('popstate', function () { render(true); });
  window.addEventListener('hashchange', function () { render(true); });
  window.addEventListener('pageshow', function () { render(false); });
  render(false);
})();
