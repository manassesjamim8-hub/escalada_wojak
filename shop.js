/* shop.js — Loja e recompensas personalizadas.
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   7. SHOP & CUSTOM REWARDS ACTIONS
   ========================================================================= */
// A loja do sistema vende apenas o ticket da roleta; a regra de compra (350 moedas, 2 por semana) vive em relics.js
function buySystemItem(itemId) {
  const item = SYSTEM_SHOP_ITEMS.find(i => i.id === itemId);
  if (item && item.type === 'ticket') buyRouletteTicket();
}

function handleAddCustomReward(e) {
  e.preventDefault();
  const titleInput = document.getElementById('reward-title-input');
  const costInput = document.getElementById('reward-cost-input');
  const title = titleInput.value.trim();
  const cost = parseInt(costInput.value, 10);

  if (!title || isNaN(cost) || cost < 1) return;

  state.customRewards.unshift({ id: 'cr_' + Date.now(), title, cost });
  titleInput.value = '';
  sfx.playClick();
  saveState();
  renderShop();
  showToast('🎁 Recompensa pessoal adicionada à loja!', 'info');
}

function redeemCustomReward(rewardId) {
  const reward = state.customRewards.find(r => r.id === rewardId);
  if (!reward) return;

  if (state.coins < reward.cost) {
    sfx.playError();
    showToast('❌ Você ainda não acumulou moedas suficientes para este prêmio.', 'error');
    return;
  }

  state.coins -= reward.cost;
  sfx.playPurchase();
  launchConfetti(40);
  saveState();
  renderAll();
  showToast(`🎉 Resgatado: "${reward.title}"! Aproveite sem culpa, você mereceu!`, 'success');
}

function deleteCustomReward(rewardId) {
  state.customRewards = state.customRewards.filter(r => r.id !== rewardId);
  saveState();
  renderShop();
}
