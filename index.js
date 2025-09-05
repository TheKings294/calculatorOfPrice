// ---------- Helpers ----------
const $ = id => document.getElementById(id);
function money(x){
    const num = Number(x);
    if (isNaN(num)) return '0,00 €';
    return num.toLocaleString('fr-FR', {minimumFractionDigits:2, maximumFractionDigits:2}) + ' €';
}
function parseNum(el){ const v = parseFloat(el.value); return isNaN(v)?0:v; }
function percent(x){
    const num = Number(x);
    if (isNaN(num)) return '0%';
    return num + '%';
}

// ---------- Elements ----------
const calcBtn = $('calcBtn'), resetBtn = $('resetBtn'), copyBtn = $('copyBtn');
const irMode = $('irMode'), liberaOptions = $('liberaOptions'), classiqueOptions = $('classiqueOptions');

const feedback = copyBtn.querySelector('.feedback');

// Toggle options display
irMode.addEventListener('change', () => {
    if(irMode.value === 'liberatoire'){ liberaOptions.style.display='block'; classiqueOptions.style.display='none'; }
    else { liberaOptions.style.display='none'; classiqueOptions.style.display='block'; }
});

// Calculate function
function calculate() {
    // Inputs
    const matiere = parseNum($('matiere'));
    const deplacement = parseNum($('deplacement'));
    const divers = parseNum($('divers'));
    const temps = parseNum($('temps'));
    const taux = parseNum($('taux'));
    const seuilTVA = parseNum($('seuilTVA'));
    const caAnnuel = parseNum($('caAnnuel'));
    const tvaRate = parseNum($('tvaRate'))/100;
    const chargesRate = parseNum($('chargesRate'))/100;
    const convives = parseNum($('convives'));
    const marge = parseNum($('marge'));


    // Base calculations
    const coutDirect = matiere + deplacement + divers;
    const coutMainOeuvre = temps * taux;
    const caHT = round2((coutDirect + coutMainOeuvre) * (1 + marge/100));

    // Charges sociales
    const cotisations = round2(caHT * chargesRate);
    const netApresCotisations = round2(caHT - cotisations);

    // TVA decision
    const assujettiTVA = caAnnuel > seuilTVA;
    const tvaAmount = assujettiTVA ? round2(caHT * tvaRate) : 0;
    const prixTTC = round2(caHT + tvaAmount);

    // IR handling
    let netAvecLiberatoire = null;
    let netAvecClassique = null;
    const libRate = parseNum($('libRate'))/100;
    const abattement = parseNum($('abattement'))/100;
    const tranche = parseNum($('trancheIR'))/100;

    // If versement libératoire selected
    if(irMode.value === 'liberatoire'){
        const irLib = round2(caHT * libRate);
        netAvecLiberatoire = round2(netApresCotisations - irLib);
    } else {
        // classique
        const revenuImposable = round2(caHT * (1 - abattement));
        const ir = round2(revenuImposable * tranche);
        netAvecClassique = round2(netApresCotisations - ir);
    }

    const prixParConvives = prixTTC/convives;

    // Build summary
    const summaryEl = $('summary');
    const breakdownEl = $('breakdown');
    summaryEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <div class="small">CA HT (matières + main d'œuvre)</div>
          <div class="result">${money(caHT)}</div>
          <div class="small muted">Assujetti TVA : <strong>${assujettiTVA ? 'Oui' : 'Non (franchise)'}</strong></div>
        </div>
        <div style="text-align:right">
          <div class="small">Prix TTC conseillé</div>
          <div class="result">${money(prixTTC)}</div>
          <div class="small muted">TVA ${tvaRate*100}% → ${money(tvaAmount)}</div>
        </div>
      </div>
    `;

    // Breakdown detailed
    let lines = [];
    lines.push({k:'Coûts directs (matières + déplacements + divers)', v: money(round2(coutDirect))});
    lines.push({k:'Main d\'œuvre ('+temps+' h × '+money(taux)+' /h)', v: money(round2(coutMainOeuvre))});
    lines.push({k:'Marge', v: percent(marge)});
    lines.push({k:'CA HT total', v: money(caHT), total:true});
    lines.push({k:'Cotisations sociales ('+ (chargesRate*100).toFixed(1) + '%)', v: money(-cotisations)});
    lines.push({k:'Net après cotisations', v: money(netApresCotisations), total:true});
    if(irMode.value === 'liberatoire'){
        const irLib = round2(caHT * libRate);
        lines.push({k:'Impôt — Versement libératoire ('+ (libRate*100).toFixed(2) + '%)', v: money(-irLib)});
        lines.push({k:'Net final (après cotisations & IR libératoire)', v: money(netAvecLiberatoire), total:true});
    } else {
        const revenuImp = round2(caHT * (1 - abattement));
        const ir = round2(revenuImp * tranche);
        lines.push({k:'Abattement forfaitaire ('+ (abattement*100).toFixed(1) + '%)', v: money(-round2(caHT * abattement))});
        lines.push({k:'Revenu imposable (après abattement)', v: money(revenuImp)});
        lines.push({k:'Impôt estimé (tranche '+ (tranche*100).toFixed(0) + '%)', v: money(-ir)});
        lines.push({k:'Net final (après cotisations & IR classique)', v: money(netAvecClassique), total:true});
    }
    lines.push({k:'TVA collectée (si assujetti)', v: money(-tvaAmount)});
    lines.push({k:'Prix TTC facturé au client', v: money(prixTTC), total:true});
    lines.push({k:'Prix par convives', v: money(prixParConvives)});

    // Render lines
    breakdownEl.innerHTML = lines.map(l => `
      <div class="line ${l.total ? 'totalLine' : ''}">
        <div style="color:${l.total? 'var(--accent)':'inherit'}">${l.k}</div>
        <div style="font-weight:${l.total?800:600}; color:${l.v.startsWith('-')? 'var(--danger)':'inherit'}">${l.v}</div>
      </div>
    `).join('');

    // For copy
    currentExport = {
        coutDirect, coutMainOeuvre, prixTTC, tvaAmount, cotisations, netApresCotisations,
        netAvecLiberatoire, netAvecClassique, assujettiTVA,
        convives, marge, caHT
    };
}

// Round helper
function round2(v){ return Math.round((v + Number.EPSILON) * 100) / 100; }

// Initial export object
let currentExport = null;

// Events
calcBtn.addEventListener('click', calculate);
resetBtn.addEventListener('click', ()=>{
    $('matiere').value = 85;
    $('deplacement').value = 10;
    $('divers').value = 5;
    $('temps').value = 6;
    $('taux').value = 25;
    $('seuilTVA').value = 33200;
    $('caAnnuel').value = 20000;
    $('tvaRate').value = 20;
    $('chargesRate').value = 23;
    $('irMode').value = 'liberatoire';
    liberaOptions.style.display='block'; classiqueOptions.style.display='none';
    $('libRate').value = 2.2;
    $('abattement').value = 34;
    $('trancheIR').value = 11;
    calculate();
});

copyBtn.addEventListener('click', ()=>{
    if(!currentExport) { alert('Calcule d\'abord.'); return; }
    const txt = [
        '=== Résumé calcul ===',
        'CA HT: ' + money(currentExport.caHT),
        'TVA collectée: ' + money(currentExport.tvaAmount),
        'Prix TTC facturé: ' + money(currentExport.prixTTC),
        'Cotisations sociales: ' + money(currentExport.cotisations),
        'Net après cotisations: ' + money(currentExport.netApresCotisations),
        currentExport.netAvecLiberatoire !== null ? ('Net après IR (libératoire): ' + money(currentExport.netAvecLiberatoire)) : ('Net après IR (classique): ' + money(currentExport.netAvecClassique)),
    ].join('\\n');
    navigator.clipboard?.writeText(txt).then(()=> {
        feedback.textContent = "✅";
        feedback.classList.add("show");

        setTimeout(() => {
            feedback.classList.remove("show")
        }, 1000);
    })
});

$('pdfBtn').addEventListener('click', ()=> {
    if(!currentExport) { alert('Calcule d\'abord.'); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text("Simulation Chef Privé (Micro-entreprise)",14,15);
    doc.autoTable({
        startY:25,
        head:[["Élément","Montant"]],
        body:[
            ["Coûts directs", money(currentExport.coutDirect)],
            ["Main d'œuvre", money(currentExport.coutMainOeuvre)],
            ["Marge", percent(currentExport.marge)],
            ["CA HT", money(currentExport.caHT)],
            ["Cotisations sociales", "- "+money(currentExport.cotisations)],
            ["Net après cotisations", money(currentExport.netApresCotisations)],
            ["Net final", money(currentExport.netAvecClassique ?? currentExport.netAvecLiberatoire)],
            ["TVA", money(currentExport.tvaAmount)],
            ["Prix TTC total", money(currentExport.prixTTC)],
            ["Prix par convive ("+currentExport.convives+" pers.)", money(currentExport.prixTTC / currentExport.convives)]
        ]
    });
    doc.save('simulation-chef-prive.pdf')
})

// Auto-calc initial
calculate();
