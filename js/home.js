window.TM6M = window.TM6M || {};

TM6M.home = (function () {
  function el(id) { return document.getElementById(id); }
  var query = '';

  function fmtDate(iso) {
    if (!iso) return '—';
    var p = iso.split('-');
    return p.length === 3 ? (p[2] + '/' + p[1] + '/' + p[0]) : iso;
  }

  function render() {
    var list = el('home-list');
    var empty = el('home-empty');
    var tests = TM6M.storage.loadTests().filter(function (t) {
      if (!query) return true;
      return (t.paciente || '').toLowerCase().indexOf(query.toLowerCase()) >= 0;
    });
    list.innerHTML = '';
    empty.hidden = tests.length > 0;

    tests.forEach(function (t) {
      var li = document.createElement('li');
      li.className = 'test-item' + (t.finalizado ? '' : ' pendiente');

      var info = document.createElement('div');
      info.className = 'test-item-info';
      var name = document.createElement('div');
      name.className = 'test-item-name';
      name.textContent = t.paciente || '(sin nombre)';
      var meta = document.createElement('div');
      meta.className = 'test-item-meta';
      var metrosTot = TM6M.calc.metrosTotales(t.filas);
      var estadoTexto = t.finalizado ? '' : (canResumeWalk(t) ? ' · caminata en curso' : ' · sin terminar');
      meta.textContent = fmtDate(t.fecha) + ' · ' + metrosTot + ' m' + estadoTexto;
      info.appendChild(name);
      info.appendChild(meta);

      var actions = document.createElement('div');
      actions.className = 'test-item-actions';

      var editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.title = 'Editar';
      editBtn.textContent = '✎';
      editBtn.addEventListener('click', function (ev) { ev.stopPropagation(); openForEdit(t); });

      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.title = 'Borrar';
      delBtn.textContent = '\u{1F5D1}';
      delBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (confirm('¿Borrar el test de ' + (t.paciente || 'este paciente') + '?')) {
          TM6M.storage.deleteTest(t.id);
          render();
        }
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(info);
      li.appendChild(actions);
      // Un test "sin terminar" no tiene sentido abrirlo como informe de solo lectura con
      // datos incompletos. Si la interrupción fue DURANTE la caminata (walkDone:false,
      // ya arrancó el cronómetro real), se retoma en vivo con el tiempo real transcurrido
      // en vez de mandarlo a Revisión — ver DECISIONS.md. Si ya había terminado la
      // caminata (recuperación/revisión interrumpida), se abre en edición como antes.
      li.addEventListener('click', function () {
        if (t.finalizado) { openForView(t); return; }
        if (canResumeWalk(t)) { resumeWalk(t); return; }
        openForEdit(t);
      });
      list.appendChild(li);
    });
  }

  function canResumeWalk(t) {
    // Comparación estricta con "false" (no solo falsy): un test guardado ANTES de
    // este cambio no tiene el campo walkDone (queda undefined). Para esos, no hay
    // forma de saber si la caminata ya había terminado o no, así que por las dudas
    // se sigue mandando a Revisión como antes, en vez de asumir que se puede retomar.
    return !t.finalizado && t.walkDone === false && !!t.startedAt;
  }

  function openForView(t) {
    TM6M.state.current = JSON.parse(JSON.stringify(t));
    TM6M.report.render();
    TM6M.ui.showView('report');
  }

  function openForEdit(t) {
    TM6M.state.current = JSON.parse(JSON.stringify(t));
    TM6M.review.render();
    TM6M.ui.showView('review');
  }

  function resumeWalk(t) {
    TM6M.state.current = JSON.parse(JSON.stringify(t));
    TM6M.test.resume();
    TM6M.ui.toast('Retomando la caminata en curso...');
  }

  function startNewTest() {
    var settings = TM6M.storage.loadSettings();
    TM6M.state.current = TM6M.model.newTest(settings);
    TM6M.patient.render();
    TM6M.ui.showView('patient');
  }

  function init() {
    el('btn-new-test').addEventListener('click', startNewTest);
    el('home-search').addEventListener('input', function () {
      query = el('home-search').value;
      render();
    });
  }

  return { init: init, render: render, startNewTest: startNewTest };
})();
