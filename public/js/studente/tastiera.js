(function () {
    'use strict';
    const plugin = window.MappAIStudenteFS?.plugin('Inquadra');
    if (typeof plugin?.statoTastiera !== 'function') return;

    const pagina = document.documentElement;
    pagina.dataset.tastieraFisica = 'assente';
    function aggiorna({collegata}) {
        pagina.dataset.tastieraFisica = collegata === true ? 'collegata' : 'assente';
    }

    async function avvia() {
        let eventi = 0;
        try {
            await plugin.addListener('tastieraCambiata', stato => {
                eventi++;
                aggiorna(stato);
            });
        } catch (_) {}
        try {
            const prima = eventi;
            const stato = await plugin.statoTastiera();
            if (prima === eventi) aggiorna(stato);
        } catch (_) {}
    }
    avvia();
})();
