// Importando o Firebase via CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase, ref, runTransaction, onValue } 
    from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// COLE AQUI AS SUAS NOVAS CONFIGURAÇÕES DO FIREBASE (JULIO CESAR & KALIL)
const firebaseConfig = {
    apiKey: "SUA_API_KEY_AQUI",
    authDomain: "SEU_PROJETO.firebaseapp.com",
    databaseURL: "https://SEU_PROJETO-default-rtdb.firebaseio.com",
    projectId: "SEU_PROJETO",
    storageBucket: "SEU_PROJETO.firebasestorage.app",
    messagingSenderId: "SEU_SENDER_ID",
    appId: "SEU_APP_ID"
};

// Inicializando o Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const fraldasRef = ref(db, 'estoque');

// Quantidades iniciais padrão caso o banco ainda esteja vazio
const estoqueInicial = { p: 5, m: 10, g: 10 };

// Função para atualizar a tela
function updateUI(counts) {
    const tamanhos = ['p', 'm', 'g'];
    tamanhos.forEach(size => {
        const span = document.getElementById(`count-${size}`);
        const card = document.getElementById(`card-${size}`);
        const btn = card.querySelector('button');
        const qtd = counts[size] ?? estoqueInicial[size];
        
        span.innerText = qtd;

        if (qtd <= 0) {
            card.classList.add('disabled');
            span.innerText = "Esgotado!";
            btn.disabled = true;
            btn.innerText = "Indisponível";
        } else {
            card.classList.remove('disabled');
            btn.disabled = false;
            btn.innerText = `Doar ${size.toUpperCase()}`;
        }
    });
}

// Sincronização em Tempo Real
onValue(fraldasRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
        updateUI(data);
    } else {
        updateUI(estoqueInicial);
    }
});

// Função de Doação com Transação
window.donate = function(size) {
    const itemRef = ref(db, `estoque/${size}`);
    
    runTransaction(itemRef, (currentCount) => {
        if (currentCount === null) return estoqueInicial[size] - 1;
        if (currentCount <= 0) return; // Se já acabou, aborta a transação
        return currentCount - 1;
    }).then((result) => {
        if (result.committed) {
            alert(`Obrigado! Sua doação de tamanho ${size.toUpperCase()} para o Kalil foi registrada.`);
        }
    }).catch((error) => {
        console.error("Erro ao processar doação:", error);
    });
};