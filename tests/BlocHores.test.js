import { BlocHores } from '../src/componentsUI/BlocHores.js';

describe('BlocHores', () => {
  const component = new BlocHores({ document });
  const quadern = (extra = {}) => ({
    quadern_id: '2090297',
    dades: { 'Alumne/a': 'Anna', Estudi: 'Informàtica', 'Estat Quadern': 'Obert' },
    ...extra,
  });
  const xifra = (root, clau) => root.querySelector(`[data-xifra="${clau}"] dd`).textContent;
  const detall = (root, clau) => root.querySelector(`[data-detall="${clau}"] dd`).textContent;

  it('mostra el progrés, les xifres pendents i les dades curriculars', () => {
    const root = component.render(quadern({
      dades: { 'Alumne/a': 'Anna', "Hores curriculars de l'estada a l'empresa": '600h', Exempció: '15%' },
      hores_informades: 316, hores_validades: 272,
      hores_restants_per_informar: 199, hores_restants_per_validar: 44,
    }));
    expect(root.className).toBe('sbid-powertoys-hores');
    expect(root.querySelector('.sbid-powertoys-hores__informades').textContent).toBe('316 h');
    expect(root.querySelector('.sbid-powertoys-hores__total').textContent).toBe('de 515 h informades');
    expect(root.querySelector('.sbid-powertoys-hores__percentatge').textContent).toBe('61,36%');
    expect([...root.querySelectorAll('.sbid-powertoys-hores__xifres dt')].map(el => el.textContent))
      .toEqual(['Falten per informar', 'Pendents de validar']);
    expect(xifra(root, 'informar')).toBe('199 h');
    expect(xifra(root, 'validar')).toBe('44 h');
    expect(root.querySelector('[role="img"]')).toBeNull();
    expect(detall(root, 'curriculars')).toBe('600h');
    expect(detall(root, 'exempcio')).toBe('15%');
    const bars = root.querySelectorAll('[role="progressbar"]');
    expect(bars).toHaveLength(1);
    expect(bars[0].classList).toContain('sbid-powertoys-progress');
    expect([bars[0].getAttribute('aria-valuemin'), bars[0].getAttribute('aria-valuenow'), bars[0].getAttribute('aria-valuemax')])
      .toEqual(['0', '316', '515']);
    expect(bars[0].querySelector('.sbid-powertoys-progress__bar').style.width).toBe(`${100 * 316 / 515}%`);
    expect(bars[0].getAttribute('aria-valuetext')).toBe('316 de 515 h informades; 199 h pendents');
    expect(bars[0].getAttribute('aria-label')).toBe('Hores informades · Anna · Quadern 2090297');
  });

  it.each([
    [null, null, null], [undefined, undefined, null], [0, 0, null],
    [0, 515, [0, 515]], [515, 0, [515, 515]], [0.5, 1.5, [0.5, 2]],
    [316, null, null], [null, 199, null], [NaN, 199, null], [316, -1, null],
  ])('tracta les hores %s i el pendent %s sense fabricar un progrés', (informades, restants, valors) => {
    const root = component.render(quadern({
      hores_informades: informades, hores_restants_per_informar: restants,
      hores_validades: null, hores_restants_per_validar: null,
    }));
    const format = hores => Number.isFinite(hores) ? `${new Intl.NumberFormat('ca').format(hores)} h` : '—';
    expect(root.querySelector('.sbid-powertoys-hores__informades').textContent).toBe(format(informades));
    expect(root.querySelector('.sbid-powertoys-hores__total').textContent).toBe(
      `de ${Number.isFinite(informades) && Number.isFinite(restants) ? format(informades + restants) : '—'} informades`,
    );
    expect(xifra(root, 'informar')).toBe(format(restants));
    expect(xifra(root, 'validar')).toBe('—');
    expect(detall(root, 'curriculars')).toBe('—');
    expect(detall(root, 'exempcio')).toBe('—');
    const bar = root.querySelector('[role="progressbar"]');
    if (valors) {
      expect([Number(bar.getAttribute('aria-valuenow')), Number(bar.getAttribute('aria-valuemax'))]).toEqual(valors);
      expect(root.querySelector('.sbid-powertoys-hores__percentatge')).not.toBeNull();
    } else {
      expect(bar).toBeNull();
      expect(root.querySelector('.sbid-powertoys-hores__percentatge')).toBeNull();
    }
    expect(root.textContent).not.toMatch(/NaN|Infinity/);
  });

  it('conserva zero hores pendents de validar i l’exempció del 0%', () => {
    const root = component.render(quadern({
      dades: { 'Alumne/a': 'Anna', Exempció: '0%', "Hores curriculars de l'estada a l'empresa": '  ' },
      hores_restants_per_validar: 0,
    }));
    expect(xifra(root, 'validar')).toBe('0 h');
    expect(detall(root, 'exempcio')).toBe('0%');
    expect(detall(root, 'curriculars')).toBe('—');
  });

  it.each([0, 44, 400, null])('no alerta mai per les hores pendents de validar (%s)', hores => {
    const root = component.render(quadern({ hores_restants_per_validar: hores }));
    expect(root.querySelector('[role="img"]')).toBeNull();
    expect(root.querySelector('[data-xifra="validar"]').classList).not.toContain('sbid-powertoys-hores__xifra--alerta');
  });

  it('marca l’avís a «Pendents de validar» quan se li demana, sense duplicar-lo', () => {
    const root = component.render(quadern({ hores_restants_per_validar: 12 }));
    component.marcaAlerta(root, 'Hi ha 1 informe periòdic passat sense realitzar');
    component.marcaAlerta(root, 'Hi ha 2 informes periòdics passats sense realitzar');
    const grup = root.querySelector('[data-xifra="validar"]');
    expect(grup.classList).toContain('sbid-powertoys-hores__xifra--alerta');
    expect(root.querySelectorAll('[role="img"]')).toHaveLength(1);
    expect(xifra(root, 'validar')).toBe('12 h ⚠️');
    const icona = root.querySelector('[role="img"]');
    expect(icona.getAttribute('aria-label')).toBe('Hi ha 2 informes periòdics passats sense realitzar');
    expect(icona.title).toBe('Hi ha 2 informes periòdics passats sense realitzar');
    expect(() => component.marcaAlerta(document.createElement('div'), 'x')).not.toThrow();
  });

  it('afegeix les hores validades només quan es demana', () => {
    const dades = quadern({ hores_validades: 272 });
    expect(component.render(dades).querySelector('[data-xifra="validades"]')).toBeNull();
    expect(xifra(component.render(dades, { ambValidades: true }), 'validades')).toBe('272 h');
    expect(xifra(component.render(quadern(), { ambValidades: true }), 'validades')).toBe('—');
  });

  it('insereix els valors de sBid només com a text', () => {
    const html = '<img src=x onerror="alert(1)">';
    const root = component.render(quadern({
      dades: { 'Alumne/a': html, "Hores curriculars de l'estada a l'empresa": html, Exempció: html },
      hores_informades: 1, hores_restants_per_informar: 1,
    }));
    expect(detall(root, 'curriculars')).toBe(html);
    expect(root.querySelector('img')).toBeNull();
  });
});
