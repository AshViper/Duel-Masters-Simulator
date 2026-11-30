---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5234行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L104 **export** interface `ApplyResult`
- L109 **export** fn `applyAction`
- L121 **export** class `IllegalAction`
- L123 interface `Response`
- L175 **export** fn `describeTrigger`
- L185 **export** interface `PendingEffectItem`
- L195 **export** fn `pendingEffectList`
- L215 fn `bindSubjectFilters`
- L241 fn `bindCondition`
- L248 fn `bindEvent`
- L266 **export** class `Ctx`

## メソッド

- L279 `handle`
- L384 `manualMoveByRule`
- L418 `manual`
- L426 `nextPhase`
- L433 `enterPhase`
- L439 `runPhase`
- L543 `turnSwitch`
- L581 `chargeMana`
- L594 `playCard`
- L686 `playAlt`
- L701 `payAlt`
- L761 `battleBonus`
- L775 `attack`
- L801 `respond`
- L824 `run`
- L845 `insertFront`
- L849 `flushTriggers`
- L870 `offerHandTriggers`
- L916 `pickManaToUntap`
- L932 `gateCandidates`
- L939 `gateReady`
- L949 `fireZoneGates`
- L965 `execZoneGate`
- L1008 `addTrigger`
- L1013 `execPickTrigger`
- L1036 `takeResponse`
- L1042 `effectTasks`
- L1047 `exec`
- L1843 `execShieldTrigger`
- L1896 `spellTriggerGranted`
- L1903 `conditionalTrigger`
- L1909 `execAttackSwap`
- L1979 `stackFromBattle`
- L2010 `execCommandUnseal`
- L2040 `sealCard`
- L2055 `afterSealRemoved`
- L2071 `crossGear`
- L2078 `godLinkHeads`
- L2091 `linkGod`
- L2101 `checkForcedAttack`
- L2106 `execLeave`
- L2414 `payCandidates`
- L2455 `execEffect`
- L3888 `useFree`
- L3906 `playFree`
- L3931 `execMove`
- L3998 `popTop`
- L4017 `faceUpShields`
- L4023 `removeFromShield`
- L4041 `placeOnShield`
- L4065 `putUnder`
- L4082 `setTapped`
- L4090 `moveTo`
- L4099 `putIntoBattle`
- L4119 `lookAtTop`
- L4224 `awakenLink`
- L4255 `unlink`
- L4277 `removeOwnSeals`
- L4306 `soulRaid`
- L4338 `withTargets`
- L4473 `abilityTasks`
- L4487 `triggerFrom`
- L4535 `triggerOthers`
- L4543 `whoMatches`
- L4548 `emit`
- L4801 `random`
- L4807 `shuffle`
- L4822 `topOfDeck`
- L4827 `draw`
- L4857 `deckToGrave`
- L4864 `moveCard`
- L5025 `deckLockedBy`
- L5030 `checkStateBased`
- L5073 `gameOver`
- L5093 `sendUnderToDeckBottom`
- L5108 `avertLossFromHand`
- L5125 `avertLossDestroySelf`
- L5156 `avertLossDestroyOwn`
- L5181 `avertLossUnder`
- L5197 `avertLoss`
- L5222 `name`
- L5230 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:283 · CROSS:285 · HYPERIZE:298 · CONCEDE:307 · MANUAL_MOVE:310 · MANUAL_TAP:321 · MANUAL_DRAW:326 · MANUAL_SHUFFLE:331 · MANUAL_POWER:336 · MANUAL_LOG:341 · NEXT_PHASE:351 · END_TURN:354 · CHARGE_MANA:357 · PLAY_CARD:359 · ATTACK:362 · TAP_ABILITY:364

### runPhase
start:446 · draw:496 · end:506

### exec
phase:1050 · turnSwitch:1054 · effect:1058 · denyTriggers:1077 · confirmOptional:1097 · castSpell:1112 · spellToGrave:1127 · enterBattle:1206 · leave:1451 · commandUnseal:1454 · attackSwap:1457 · attackSwapOrder:1460 · pickTrigger:1473 · abilityEnd:1476 · kirifudash:1479 · attackEnd:1494 · linkRelease:1519 · hyperize:1537 · blockStep:1558 · attackResolve:1578 · battle:1602 · battleWon:1670 · beforeBreak:1674 · breakShields:1682 · shieldTrigger:1821 · orderShieldTriggers:1824

### execLeave
stay:2209 · shedUnder:2211 · underToDeckBottom:2226 · unflip:2236 · shedTop:2245 · seal:2257 · escape:2266 · destroySelf:2276 · faceUpShieldToGrave:2279 · avertCost:2297 · payCards:2330 · destroyOther:2360

### execEffect
draw:2462 · addManaFromDeck:2485 · addShieldFromDeck:2487 · choose:2489 · nextSummonDiscount:2494 · markUsed:2498 · deckTopTo:2503 · revealUntilSameCost:2542 · discardRandom:2563 · destroyDuplicates:2593 · seal:2611 · discardUnder:2615 · optional:2676 · opponentMay:2686 · sBack:2690 · ifChosen:2700 · repeat:2705 · chooseDest:2720 · revealTopAll:2739 · revealUntil:2766 · attachGear:2798 · buzzRenda:2828 · upToTimes:2857 · magibomber:2867 · manual:2899 · extraTurn:2911 · skipRestOfTurn:2915 · chooseName:2924 · useOnce:2944 · zoneGate:2949 · dSwitchFlip:2951 · winGame:2957 · breakShields:2961 · selfAction:2964 · turnStatic:3015 · playFree:3033 · flipSelf:3037 · destroyTopCard:3057 · splitFate:3072 · castSelfTwin:3103 · castOwnTwin:3108 · atTurnEnd:3126 · useAbilityOf:3139 · godLink:3172 · godUnlink:3187 · swapGraveMana:3205 · shieldForce:3214 · dynamo:3230 · shieldPlus:3240 · handPlay:3282 · revealTopUse:3312 · ninjaChange:3343 · grSummon:3362 · afterAttack:3373 · chooseNumber:3381 · lookAtHand:3391 · tapOrUntap:3396 · fight:3414 · fightPair:3422 · gachinko:3459 · flipShieldFace:3479 · conditional:3485 · chooseOne:3490 · lookAtTop:3513 · powerMod:3515 · grantKeyword:3533 · move:3553 · bounce:3556 · toHand:3557 · shieldToHand:3558 · graveyardToHand:3559 · toMana:3560 · toGraveyard:3561 · toShield:3562 · toDeckBottom:3563 · toDeckTop:3564 · putIntoBattle:3565 · destroy:3567 · tap:3571 · untap:3573 · putSelfIntoBattle:3580 · shuffleDeck:3587 · graveToDeckBottom:3594 · keepOneEachToDeck:3617 · graveyardToDeck:3662 · refreshHandShields:3692 · underOrShieldPile:3723 · peekTopUse:3771 · revealTopCard:3806 · playRevealed:3828 · soulRaid:3842 · removeOwnSeals:3844 · awakenLink:3846 · shieldGamble:3849 · playFromHandFree:3869

### execMove
battle:3951 · under:3959 · deckTop:3962 · deckBottom:3974 · shieldTop:3976

### emit
CARD_DRAWN:4554 · CREATURE_SUMMONED:4559 · CREATURE_DESTROYED:4634 · CARD_MOVED:4659 · CREATURE_LEFT:4673 · ATTACK_DECLARED:4684 · CREATURE_TAPPED:4694 · SHIELD_LEFT:4701 · UNDER_LEFT:4713 · CARD_TARGETED:4720 · BLOCKED:4723 · BATTLE_WON:4728 · TURN_STARTED:4741 · TURN_ENDED:4744 · BROKE_SHIELDS:4747 · SHIELD_BROKEN:4751 · SHIELD_ADDED:4756 · CARD_DISCARDED:4760 · CARD_PLAYED:4778 · SPELL_CAST:4785

