import { InformesMensuals } from '../src/componentsUI/InformesMensuals.js';

describe('InformesMensuals', () => {
  let component;
  const xips = llista => [...llista.querySelectorAll('li')];
  const variant = xip => xip.className.split('--')[1];

  beforeEach(() => {
    document.body.replaceChildren();
    component = new InformesMensuals({ document, avui: () => new Date(2026, 11, 15) });
  });

  it('mostra un xip per mes, ordenat, amb el mes curt, la lletra i la variant de cada estat', () => {
    const llista = component.render([
      { mes: '202612', estat: 'pendent' },
      { mes: '202609', estat: 'signat', text: 'Signat' },
      { mes: '202611', estat: 'pendent' },
      { mes: '202610', estat: 'omplert' },
    ]);
    expect(llista.tagName).toBe('UL');
    expect(llista.getAttribute('aria-label')).toBe('Informes mensuals');
    expect(xips(llista).map(xip => xip.querySelector('.sbid-powertoys-informes__mes').textContent))
      .toEqual(['09/26', '10/26', '11/26', '12/26']);
    expect(xips(llista).map(xip => xip.querySelector('.sbid-powertoys-informes__lletra').textContent))
      .toEqual(['S', 'O', 'P', 'P']);
    expect(xips(llista).map(variant)).toEqual(['signat', 'omplert', 'endarrerit', 'pendent']);
    expect(xips(llista).map(xip => xip.getAttribute('aria-label'))).toEqual([
      'setembre del 2026: signat (Signat)',
      'octubre del 2026: omplert per l’alumne, pendent de signar',
      'novembre del 2026: pendent d’omplir, mes ja acabat',
      'desembre del 2026: pendent d’omplir',
    ]);
    expect(xips(llista).every(xip => xip.tabIndex === 0)).toBe(true);
  });

  it('mostra els estats desconeguts amb «?» i el text original, i els mesos mal formats tal com arriben', () => {
    const html = '<img src=x onerror="alert(1)">';
    const llista = component.render([{ mes: html, estat: 'circuit', text: html }, { mes: '202610', estat: '' }]);
    const [primer, segon] = xips(llista);
    expect(variant(primer)).toBe('desconegut');
    expect(primer.querySelector('.sbid-powertoys-informes__lletra').textContent).toBe('?');
    expect(primer.querySelector('.sbid-powertoys-informes__mes').textContent).toBe(html);
    expect(primer.getAttribute('aria-label')).toBe(`${html}: ${html}`);
    expect(segon.getAttribute('aria-label')).toBe('octubre del 2026: estat desconegut');
    expect(llista.querySelector('img')).toBeNull();
  });

  it('obre un popup compartit amb el detall en passar-hi, enfocar o tocar, i el tanca en sortir', () => {
    const llista = component.render([{ mes: '202609', estat: 'signat' }, { mes: '202610', estat: 'omplert' }]);
    document.body.append(llista);
    const [primer, segon] = xips(llista);
    expect(document.querySelector('[role="tooltip"]')).toBeNull();

    primer.dispatchEvent(new MouseEvent('mouseenter'));
    const popup = document.querySelector('[role="tooltip"]');
    expect(popup.hidden).toBe(false);
    expect(popup.textContent).toBe('setembre del 2026: signat');
    expect(popup.previousElementSibling).toBe(llista);
    primer.dispatchEvent(new MouseEvent('mouseleave'));
    expect(popup.hidden).toBe(true);

    segon.focus();
    expect(document.querySelectorAll('[role="tooltip"]')).toHaveLength(1);
    expect(popup.hidden).toBe(false);
    expect(popup.textContent).toBe('octubre del 2026: omplert per l’alumne, pendent de signar');
    segon.blur();
    expect(popup.hidden).toBe(true);
    segon.click();
    expect(popup.hidden).toBe(false);
  });

  it('retorna una llista buida sense informes', () => {
    expect(component.render([]).children).toHaveLength(0);
  });
});
