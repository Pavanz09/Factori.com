import { PRODUCTS } from '../../data/products';
import { QUEST_IDS } from '../../data/quests';
import { clearTrackedEvents, getTrackedEvents } from '../../utils/track';
import { selectPaidSubtotal } from '../selectors';
import { INITIAL_CART_STATE } from '../cartSlice';
import { INITIAL_REWARDS_STATE } from '../rewardsSlice';
import { createInitialQuestsState } from '../questsSlice';
import { INITIAL_LIVE_STATE } from '../liveSlice';
import { useAppStore } from '../useAppStore';
import { getMembershipTier, INITIAL_USER_STATE } from '../userSlice';

function resetStore() {
  clearTrackedEvents();
  useAppStore.setState({
    user: { ...INITIAL_USER_STATE },
    cart: { ...INITIAL_CART_STATE },
    rewards: { ...INITIAL_REWARDS_STATE },
    quests: createInitialQuestsState(),
    live: { ...INITIAL_LIVE_STATE },
  });
}

describe('useAppStore cart + quest + streak integration', () => {
  beforeEach(() => {
    resetStore();
  });

  it('auto-injects celebrity gift at 5 clothing items and removes it when reduced below 5', () => {
    const shirt = PRODUCTS.find(p => p.category === 'Clothing')!;
    const store = useAppStore.getState();

    store.addItem(shirt, { quantity: 5 });

    let state = useAppStore.getState();
    const giftItem = state.cart.items.find(i => i.isGift);
    expect(giftItem).toBeDefined();
    expect(giftItem?.product.price).toBe(0);
    expect(selectPaidSubtotal(state)).toBe(shirt.price * 5);

    const buy5 = state.quests.progress.find(
      p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
    );
    expect(buy5?.unlocked).toBe(true);

    // Gift item cannot be removed directly.
    state.removeItem(giftItem!.lineId);
    expect(useAppStore.getState().cart.items.some(i => i.isGift)).toBe(true);

    // Reducing paid quantity below 5 auto-removes gift item & re-locks quest.
    const paidLine = state.cart.items.find(i => !i.isGift)!;
    state.updateQuantity(paidLine.lineId, -1);

    state = useAppStore.getState();
    expect(state.cart.items.some(i => i.isGift)).toBe(false);
    expect(
      state.quests.progress.find(
        p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
      )?.unlocked,
    ).toBe(false);

    const events = getTrackedEvents().map(e => e.event);
    expect(events).toContain('item_added');
    expect(events).toContain('quest_unlocked');
  });

  it('unlocks signed gift and updates nextLockedNudge across 5 distinct clothing items, then re-locks on removal', () => {
    const clothing = PRODUCTS.filter(p => p.category === 'Clothing').slice(0, 5);
    clothing.forEach(item => {
      useAppStore.getState().addItem(item);
    });

    let state = useAppStore.getState();
    expect(state.cart.items.some(i => i.isGift)).toBe(true);
    expect(
      state.quests.progress.find(
        p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
      )?.unlocked,
    ).toBe(true);

    // Remove 1 paid clothing item -> re-locks signed gift & removes gift item.
    const firstPaid = state.cart.items.find(i => !i.isGift)!;
    state.removeItem(firstPaid.lineId);

    state = useAppStore.getState();
    expect(state.cart.items.some(i => i.isGift)).toBe(false);
    expect(
      state.quests.progress.find(
        p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
      )?.unlocked,
    ).toBe(false);
    expect(state.quests.nextLockedNudge).not.toBeNull();
  });

  it('claims daily streak, uses streak freeze on a missed day, and tracks event', () => {
    const day1 = useAppStore.getState().claimDailyCheckIn('2026-12-01');
    expect(day1.claimed).toBe(true);
    expect(day1.newStreak).toBe(1);

    // Duplicate same-day check-in is ignored.
    const dup = useAppStore.getState().claimDailyCheckIn('2026-12-01');
    expect(dup.claimed).toBe(false);

    // Skipped Dec 2 -> Dec 3 consumes 1 streak freeze instead of resetting.
    const day3 = useAppStore.getState().claimDailyCheckIn('2026-12-03');
    expect(day3.claimed).toBe(true);
    expect(day3.usedFreeze).toBe(true);
    expect(day3.newStreak).toBe(2);
    expect(useAppStore.getState().user.streakFreezes).toBe(0);

    // Consecutive daily check-in advances streak; missing a day with 0 freezes resets to 1.
    const day4 = useAppStore.getState().claimDailyCheckIn('2026-12-04');
    expect(day4.newStreak).toBe(3);
    const day6Reset = useAppStore.getState().claimDailyCheckIn('2026-12-06');
    expect(day6Reset.usedFreeze).toBe(false);
    expect(day6Reset.newStreak).toBe(1);

    // Reaching Day 7 awards 250 bonus coins and +1 Streak Freeze.
    ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'].forEach(
      dateKey => {
        useAppStore.getState().claimDailyCheckIn(dateKey);
      },
    );
    const day7 = useAppStore.getState().claimDailyCheckIn('2026-12-12');
    expect(day7.newStreak).toBe(7);
    expect(day7.coinsAwarded).toBe(250);
    expect(useAppStore.getState().user.streakFreezes).toBe(1);
  });

  it('completes Rs 10,000+ checkout, claims quests, adds ticket & signed item to vault, awards XP/coins, and opens mystery box', () => {
    const clothing = PRODUCTS.filter(p => p.category === 'Clothing').slice(0, 5);
    clothing.forEach(item => {
      useAppStore.getState().addItem(item);
    });
    const headphones = PRODUCTS.find(p => p.id === 'gd-01')!;
    useAppStore.getState().addItem(headphones);

    const stateBefore = useAppStore.getState();
    const paidSubtotal = selectPaidSubtotal(stateBefore);
    expect(paidSubtotal).toBeGreaterThanOrEqual(10000);

    const result = stateBefore.completeCheckout({
      paidSubtotal,
      coinsUsed: 100,
      finalTotal: paidSubtotal - 100,
    });

    expect(result.orderId).toMatch(/^ord_/);
    expect(result.earnedMysteryBoxId).toBeTruthy();
    expect(result.xpEarned).toBeGreaterThan(0);
    expect(result.coinsEarned).toBeGreaterThan(0);

    const stateAfter = useAppStore.getState();
    // Cart cleared
    expect(stateAfter.cart.items).toHaveLength(0);
    // Quests marked claimed
    expect(stateAfter.quests.claimedQuestIds).toContain(
      QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
    );
    expect(stateAfter.quests.claimedQuestIds).toContain(
      QUEST_IDS.SPEND_MOVIE_TICKET,
    );
    // Vault contains signed item, movie ticket, and mystery box
    expect(
      stateAfter.rewards.vault.some(v => v.reward.kind === 'ITEM'),
    ).toBe(true);
    expect(
      stateAfter.rewards.vault.some(v => v.reward.kind === 'TICKET'),
    ).toBe(true);
    expect(
      stateAfter.rewards.vault.some(v => v.source === 'MYSTERY_BOX'),
    ).toBe(true);

    // Open mystery box with deterministic weighted roll (e.g. 0.5 -> COUPON)
    const opened = stateAfter.openMysteryBox(result.earnedMysteryBoxId!, 0.5);
    expect(opened?.opened).toBe(true);
    expect(opened?.reward.kind).toBe('COUPON');

    // Toggle used state in vault
    const ticket = stateAfter.rewards.vault.find(
      v => v.reward.kind === 'TICKET',
    )!;
    expect(ticket.used).toBe(false);
    useAppStore.getState().toggleVaultRewardUsed(ticket.id);
    expect(
      useAppStore.getState().rewards.vault.find(v => v.id === ticket.id)?.used,
    ).toBe(true);

    const eventNames = getTrackedEvents().map(e => e.event);
    expect(eventNames).toContain('checkout_completed');
    expect(eventNames).toContain('reward_opened');
  });

  it('defaults to Virat Kohli signed tee, switches to MS Dhoni inline, limits spin wheel to 1/day, and resets cleanly', () => {
    const store = useAppStore.getState();
    expect(store.user.hasOnboarded).toBe(true);
    expect(store.user.hasAuthenticated).toBe(false);
    expect(store.user.selectedCelebrityId).toBe('celeb-virat');

    store.continueAsGuest();

    let state = useAppStore.getState();
    expect(state.user.hasAuthenticated).toBe(true);
    expect(state.user.coins).toBe(200); // 150 starter + 50 guest welcome bonus

    // Buying 5 products across categories unlocks Virat Kohli Signed T-Shirt
    const mixed = PRODUCTS.slice(0, 5);
    mixed.forEach(item => useAppStore.getState().addItem(item));

    let gift = useAppStore.getState().cart.items.find(i => i.isGift);
    expect(gift?.signedByCelebrityName).toBe('Virat Kohli');

    // Switching inline to MS Dhoni swaps the free gift item immediately
    useAppStore.getState().setCelebrity('celeb-dhoni');
    gift = useAppStore.getState().cart.items.find(i => i.isGift);
    expect(gift?.signedByCelebrityName).toBe('MS Dhoni');

    // Spin wheel: 1 free spin per day
    const spin1 = useAppStore.getState().spinRewardWheel('2026-12-06', 0.1);
    expect(spin1).not.toBeNull();
    const spin2SameDay = useAppStore
      .getState()
      .spinRewardWheel('2026-12-06', 0.1);
    expect(spin2SameDay).toBeNull();

    const spinNextDay = useAppStore
      .getState()
      .spinRewardWheel('2026-12-07', 0.45);
    expect(spinNextDay).not.toBeNull();

    // Birthday Surprise Gift unlocks on checkout when birthdayDate is set and paidSubtotal >= 5000
    // + Friends Squad Share daily bonus & Gift Your Loved Ones wrap (+100 XP)
    expect(getMembershipTier(1).tierName).toBe('Bronze');
    expect(getMembershipTier(2).tierName).toBe('Silver');
    expect(getMembershipTier(3).tierName).toBe('Gold');

    expect(useAppStore.getState().claimSquadShareBonus('2026-12-06')).toBe(true);
    expect(useAppStore.getState().claimSquadShareBonus('2026-12-06')).toBe(false);

    useAppStore
      .getState()
      .submitInstagramEntry('ananya_drops', 'https://instagram.com/reel/abc');
    expect(useAppStore.getState().user.instagramEntry?.handle).toBe(
      '@ananya_drops',
    );

    useAppStore.getState().setBirthdayDate('14 Aug');
    useAppStore.getState().setGiftRecipient({
      recipientName: 'Ananya',
      occasion: 'Birthday',
      message: 'Happy Birthday!',
    });
    mixed.forEach(item => useAppStore.getState().addItem(item));
    const sub = selectPaidSubtotal(useAppStore.getState());
    expect(sub).toBeGreaterThanOrEqual(5000);
    const giftRes = useAppStore.getState().completeCheckout({
      paidSubtotal: sub,
      coinsUsed: 0,
      finalTotal: sub,
    });
    expect(giftRes.xpEarned).toBe(Math.floor(sub / 20) + 100);
    expect(useAppStore.getState().user.giftRecipient).toBeNull();
    expect(
      useAppStore
        .getState()
        .rewards.vault.some(v => v.reward.id === 'rew-birthday-surprise'),
    ).toBe(true);

    // Reset demo data restores fresh state
    useAppStore.getState().resetDemoData();
    state = useAppStore.getState();
    expect(state.user.hasAuthenticated).toBe(false);
    expect(state.user.selectedCelebrityId).toBe('celeb-virat');
    expect(state.cart.items).toHaveLength(0);
  });
});
