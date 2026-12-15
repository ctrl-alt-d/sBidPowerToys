import { InformesMensuals } from '../src/componentsUI/InformesMensuals.js';

describe('InformesMensuals', () => {
  let component;
  const xips = llista => [...llista.querySelectorAll('li')];
  const variant = xip => xip.className.split('--')[1];
  const informe = (data, estat, text) => ({ data, mes: data?.slice(0, 7).replace('-', '') ?? null, estat, text });

  beforeEach(() => {
    document.body.replaceChildren();
    component = new InformesMensuals({ document, avui: () => '2026-12-15' });
  });

  it('mostra un xip per informe, ordenat per data, amb el mes curt, la lletra i la variant de cada estat', () => {
    const llista = component.render([
      informe('2026-12-31', 'pendent', "Pendent per part de l'alumne"),
      informe('2026-09-30', 'realitzat', 'Realitzada'),
      informe('2026-11-30', 'pendent', "Pendent per part de l'alumne"),
      informe('2026-12-15', 'pendent', ''),
      informe('2026-10-30', 'realitzat', ''),
    ]);
    expect(llista.tagName).toBe('UL');
    expect(llista.getAttribute('aria-label')).toBe('Informes periòdics');
    expect(xips(llista).map(xip => xip.querySelector('.sbid-powertoys-informes__mes').textContent))
      .toEqual(['09/26', '10/26', '11/26', '12/26', '12/26']);
    expect(xips(llista).map(xip => xip.querySelector('.sbid-powertoys-informes__lletra').textContent))
      .toEqual(['R', 'R', 'P', 'P', 'P']);
    expect(xips(llista).map(variant)).toEqual(['realitzat', 'realitzat', 'endarrerit', 'pendent', 'pendent']);
    expect(xips(llista).map(xip => xip.getAttribute('aria-label'))).toEqual([
      '30/09/2026: Realitzada',
      '30/10/2026: realitzat',
      "30/11/2026: Pendent per part de l'alumne · data ja passada",
      '15/12/2026: pendent',
      "31/12/2026: Pendent per part de l'alumne",
    ]);
    expect(xips(llista).every(xip => xip.tabIndex === 0)).toBe(true);
  });

  it('mostra els estats desconeguts amb «?» i el text original, i els informes sense data', () => {
    const html = '<img src=x onerror="alert(1)">';
    const llista = component.render([{ data: null, mes: null, estat: 'desconegut', text: html }, informe('2026-10-30', '', '')]);
    const [primer, segon] = xips(llista);
    expect(variant(primer)).toBe('desconegut');
    expect(primer.querySelector('.sbid-powertoys-informes__lletra').textContent).toBe('?');
    expect(primer.querySelector('.sbid-powertoys-informes__mes').textContent).toBe('—');
    expect(primer.getAttribute('aria-label')).toBe(`Sense data: ${html}`);
    expect(segon.getAttribute('aria-label')).toBe('30/10/2026: estat desconegut');
    expect(llista.querySelector('img')).toBeNull();
  });

  it('obre un popup compartit amb el detall en passar-hi, enfocar o tocar, i el tanca en sortir', () => {
    const llista = component.render([informe('2026-09-30', 'realitzat', 'Realitzada'), informe('2026-10-30', 'realitzat', 'Realitzada')]);
    document.body.append(llista);
    const [primer, segon] = xips(llista);
    expect(document.querySelector('[role="tooltip"]')).toBeNull();

    primer.dispatchEvent(new MouseEvent('mouseenter'));
    const popup = document.querySelector('[role="tooltip"]');
    expect(popup.hidden).toBe(false);
    expect(popup.textContent).toBe('30/09/2026: Realitzada');
    expect(popup.previousElementSibling).toBe(llista);
    primer.dispatchEvent(new MouseEvent('mouseleave'));
    expect(popup.hidden).toBe(true);

    segon.focus();
    expect(document.querySelectorAll('[role="tooltip"]')).toHaveLength(1);
    expect(popup.hidden).toBe(false);
    expect(popup.textContent).toBe('30/10/2026: Realitzada');
    segon.blur();
    expect(popup.hidden).toBe(true);
    segon.click();
    expect(popup.hidden).toBe(false);
  });

  it('considera endarrerits els informes passats que no estan realitzats', () => {
    const informes = [
      informe('2026-11-30', 'pendent'), informe('2026-11-30', 'realitzat'), informe('2026-10-30', 'desconegut'),
      informe('2026-12-15', 'pendent'), informe('2026-12-31', 'pendent'), { data: null, estat: 'pendent' },
    ];
    expect(component.endarrerits(informes)).toEqual([informes[0], informes[2]]);
    expect(component.endarrerits([])).toEqual([]);
  });

  it('retorna una llista buida sense informes', () => {
    expect(component.render([]).children).toHaveLength(0);
  });
});
