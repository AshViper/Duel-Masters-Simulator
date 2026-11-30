---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5167行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L102 **export** interface `ApplyResult`
- L107 **export** fn `applyAction`
- L119 **export** class `IllegalAction`
- L121 interface `Response`
- L173 **export** fn `describeTrigger`
- L183 **export** interface `PendingEffectItem`
- L193 **export** fn `pendingEffectList`
- L213 fn `bindSubjectFilters`
- L239 fn `bindCondition`
- L246 fn `bindEvent`
- L264 **export** class `Ctx`

## メソッド

- L277 `handle`
- L382 `manualMoveByRule`
- L416 `manual`
- L424 `nextPhase`
- L431 `enterPhase`
- L437 `runPhase`
- L541 `turnSwitch`
- L579 `chargeMana`
- L592 `playCard`
- L684 `playAlt`
- L699 `payAlt`
- L759 `battleBonus`
- L773 `attack`
- L799 `respond`
- L822 `run`
- L843 `insertFront`
- L847 `flushTriggers`
- L868 `offerHandTriggers`
- L914 `pickManaToUntap`
- L930 `gateCandidates`
- L937 `gateReady`
- L947 `fireZoneGates`
- L963 `execZoneGate`
- L1006 `addTrigger`
- L1011 `execPickTrigger`
- L1034 `takeResponse`
- L1040 `effectTasks`
- L1045 `exec`
- L1813 `execShieldTrigger`
- L1866 `spellTriggerGranted`
- L1873 `conditionalTrigger`
- L1879 `execAttackSwap`
- L1949 `stackFromBattle`
- L1980 `execCommandUnseal`
- L2010 `sealCard`
- L2025 `afterSealRemoved`
- L2041 `crossGear`
- L2048 `godLinkHeads`
- L2061 `linkGod`
- L2071 `checkForcedAttack`
- L2076 `execLeave`
- L2384 `payCandidates`
- L2425 `execEffect`
- L3829 `useFree`
- L3847 `playFree`
- L3872 `execMove`
- L3939 `popTop`
- L3958 `faceUpShields`
- L3964 `removeFromShield`
- L3982 `placeOnShield`
- L4006 `putUnder`
- L4023 `setTapped`
- L4031 `moveTo`
- L4040 `putIntoBattle`
- L4060 `lookAtTop`
- L4165 `awakenLink`
- L4196 `unlink`
- L4218 `removeOwnSeals`
- L4247 `soulRaid`
- L4279 `withTargets`
- L4414 `abilityTasks`
- L4428 `triggerFrom`
- L4475 `triggerOthers`
- L4483 `whoMatches`
- L4488 `emit`
- L4740 `random`
- L4746 `shuffle`
- L4761 `topOfDeck`
- L4766 `draw`
- L4796 `deckToGrave`
- L4803 `moveCard`
- L4958 `deckLockedBy`
- L4963 `checkStateBased`
- L5006 `gameOver`
- L5026 `sendUnderToDeckBottom`
- L5041 `avertLossFromHand`
- L5058 `avertLossDestroySelf`
- L5089 `avertLossDestroyOwn`
- L5114 `avertLossUnder`
- L5130 `avertLoss`
- L5155 `name`
- L5163 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:281 · CROSS:283 · HYPERIZE:296 · CONCEDE:305 · MANUAL_MOVE:308 · MANUAL_TAP:319 · MANUAL_DRAW:324 · MANUAL_SHUFFLE:329 · MANUAL_POWER:334 · MANUAL_LOG:339 · NEXT_PHASE:349 · END_TURN:352 · CHARGE_MANA:355 · PLAY_CARD:357 · ATTACK:360 · TAP_ABILITY:362

### runPhase
start:444 · draw:494 · end:504

### exec
phase:1048 · turnSwitch:1052 · effect:1056 · denyTriggers:1072 · confirmOptional:1092 · castSpell:1107 · spellToGrave:1122 · enterBattle:1195 · leave:1439 · commandUnseal:1442 · attackSwap:1445 · attackSwapOrder:1448 · pickTrigger:1461 · abilityEnd:1464 · kirifudash:1467 · attackEnd:1482 · linkRelease:1507 · hyperize:1525 · blockStep:1546 · attackResolve:1566 · battle:1590 · battleWon:1658 · beforeBreak:1662 · breakShields:1670 · shieldTrigger:1791 · orderShieldTriggers:1794

### execLeave
stay:2179 · shedUnder:2181 · underToDeckBottom:2196 · unflip:2206 · shedTop:2215 · seal:2227 · escape:2236 · destroySelf:2246 · faceUpShieldToGrave:2249 · avertCost:2267 · payCards:2300 · destroyOther:2330

### execEffect
draw:2432 · addManaFromDeck:2455 · addShieldFromDeck:2457 · choose:2459 · nextSummonDiscount:2464 · markUsed:2468 · deckTopTo:2471 · revealUntilSameCost:2510 · discardRandom:2531 · destroyDuplicates:2561 · seal:2579 · discardUnder:2583 · optional:2644 · opponentMay:2647 · sBack:2651 · ifChosen:2661 · repeat:2666 · chooseDest:2681 · revealTopAll:2700 · revealUntil:2727 · attachGear:2759 · buzzRenda:2789 · upToTimes:2818 · magibomber:2828 · manual:2860 · extraTurn:2872 · skipRestOfTurn:2876 · useOnce:2885 · zoneGate:2890 · dSwitchFlip:2892 · winGame:2898 · breakShields:2902 · selfAction:2905 · turnStatic:2956 · playFree:2974 · flipSelf:2978 · destroyTopCard:2998 · splitFate:3013 · castSelfTwin:3044 · castOwnTwin:3049 · atTurnEnd:3067 · useAbilityOf:3080 · godLink:3113 · godUnlink:3128 · swapGraveMana:3146 · shieldForce:3155 · dynamo:3171 · shieldPlus:3181 · handPlay:3223 · revealTopUse:3253 · ninjaChange:3284 · grSummon:3303 · afterAttack:3314 · chooseNumber:3322 · lookAtHand:3332 · tapOrUntap:3337 · fight:3355 · fightPair:3363 · gachinko:3400 · flipShieldFace:3420 · conditional:3426 · chooseOne:3431 · lookAtTop:3454 · powerMod:3456 · grantKeyword:3474 · move:3494 · bounce:3497 · toHand:3498 · shieldToHand:3499 · graveyardToHand:3500 · toMana:3501 · toGraveyard:3502 · toShield:3503 · toDeckBottom:3504 · toDeckTop:3505 · putIntoBattle:3506 · destroy:3508 · tap:3512 · untap:3514 · putSelfIntoBattle:3521 · shuffleDeck:3528 · graveToDeckBottom:3535 · keepOneEachToDeck:3558 · graveyardToDeck:3603 · refreshHandShields:3633 · underOrShieldPile:3664 · peekTopUse:3712 · revealTopCard:3747 · playRevealed:3769 · soulRaid:3783 · removeOwnSeals:3785 · awakenLink:3787 · shieldGamble:3790 · playFromHandFree:3810

### execMove
battle:3892 · under:3900 · deckTop:3903 · deckBottom:3915 · shieldTop:3917

### emit
CARD_DRAWN:4493 · CREATURE_SUMMONED:4498 · CREATURE_DESTROYED:4573 · CARD_MOVED:4598 · CREATURE_LEFT:4612 · ATTACK_DECLARED:4623 · CREATURE_TAPPED:4633 · SHIELD_LEFT:4640 · UNDER_LEFT:4652 · CARD_TARGETED:4659 · BLOCKED:4662 · BATTLE_WON:4667 · TURN_STARTED:4680 · TURN_ENDED:4683 · BROKE_SHIELDS:4686 · SHIELD_BROKEN:4690 · SHIELD_ADDED:4695 · CARD_DISCARDED:4699 · CARD_PLAYED:4717 · SPELL_CAST:4724

