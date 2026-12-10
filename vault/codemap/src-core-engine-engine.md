---
tags: [codemap, generated]
generated: 2026-12-10
---
# src/core/engine/engine.ts（5857行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L107 **export** interface `ApplyResult`
- L112 **export** fn `applyAction`
- L124 **export** class `IllegalAction`
- L126 interface `Response`
- L181 **export** fn `describeTrigger`
- L191 **export** interface `PendingEffectItem`
- L203 **export** fn `pendingEffectList`
- L229 fn `bindSubjectFilters`
- L255 fn `bindCondition`
- L262 fn `bindEvent`
- L283 **export** class `Ctx`
- L5852 **export** fn `cancelableSource`

## メソッド

- L296 `handle`
- L411 `manualMoveByRule`
- L451 `manual`
- L459 `nextPhase`
- L466 `enterPhase`
- L472 `runPhase`
- L576 `turnSwitch`
- L615 `chargeMana`
- L628 `playCard`
- L723 `playAlt`
- L738 `payAlt`
- L801 `battleBonus`
- L815 `attack`
- L841 `respond`
- L864 `run`
- L900 `insertFront`
- L904 `flushTriggers`
- L925 `offerHandTriggers`
- L973 `pickManaToUntap`
- L989 `gateCandidates`
- L996 `gateReady`
- L1006 `fireZoneGates`
- L1022 `execZoneGate`
- L1065 `addTrigger`
- L1070 `execPickTrigger`
- L1096 `takeResponse`
- L1102 `effectTasks`
- L1107 `exec`
- L2017 `execShieldTrigger`
- L2071 `spellTriggerGranted`
- L2078 `chosenCount`
- L2085 `conditionalTrigger`
- L2092 `execAttackSwap`
- L2172 `carryAttackCount`
- L2181 `stackFromBattle`
- L2212 `execCommandUnseal`
- L2269 `finalField`
- L2275 `sealsLocked`
- L2283 `sealCard`
- L2302 `afterSealRemoved`
- L2329 `crossGear`
- L2336 `godLinkHeads`
- L2352 `linkGod`
- L2362 `checkForcedAttack`
- L2367 `execLeave`
- L2712 `payCandidates`
- L2755 `execEffect`
- L4281 `useFree`
- L4328 `playFree`
- L4358 `execMove`
- L4440 `popTop`
- L4459 `faceUpShields`
- L4465 `removeFromShield`
- L4483 `placeOnShield`
- L4507 `putUnder`
- L4525 `underPlaced`
- L4531 `fireHyperspatialTriggers`
- L4546 `setTapped`
- L4554 `moveTo`
- L4564 `putEvolutionFree`
- L4611 `evolveTask`
- L4615 `putIntoBattle`
- L4637 `lookAtTop`
- L4781 `awakenLink`
- L4813 `unlink`
- L4835 `removeOwnSeals`
- L4870 `soulRaid`
- L4903 `withTargets`
- L5041 `abilityTasks`
- L5056 `fireElementEntered`
- L5066 `triggerFrom`
- L5121 `addSimultaneousSubject`
- L5132 `triggerOthers`
- L5140 `whoMatches`
- L5145 `emit`
- L5404 `random`
- L5410 `shuffle`
- L5425 `topOfDeck`
- L5430 `draw`
- L5463 `deckToGrave`
- L5470 `moveCard`
- L5641 `deckLockedBy`
- L5646 `checkStateBased`
- L5689 `gameOver`
- L5709 `sendUnderToDeckBottom`
- L5724 `avertLossFromHand`
- L5741 `avertLossDestroySelf`
- L5772 `avertLossDestroyOwn`
- L5797 `avertLossUnder`
- L5813 `avertLoss`
- L5838 `name`
- L5846 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:300 · CROSS:302 · HYPERIZE:315 · CANCEL_EFFECT:324 · CONCEDE:334 · MANUAL_MOVE:337 · MANUAL_TAP:348 · MANUAL_DRAW:353 · MANUAL_SHUFFLE:358 · MANUAL_POWER:363 · MANUAL_LOG:368 · NEXT_PHASE:378 · END_TURN:381 · CHARGE_MANA:384 · PLAY_CARD:386 · ATTACK:389 · TAP_ABILITY:391

### runPhase
start:479 · draw:529 · end:539

### exec
phase:1110 · turnSwitch:1114 · effect:1118 · denyTriggers:1137 · confirmOptional:1157 · castSpell:1174 · spellToGrave:1193 · enterBattle:1307 · leave:1599 · commandUnseal:1602 · attackSwap:1605 · attackSwapOrder:1608 · pickTrigger:1621 · stepTrigger:1624 · abilityEnd:1649 · kirifudash:1652 · attackEnd:1667 · linkRelease:1692 · hyperize:1710 · blockStep:1731 · attackResolve:1751 · battle:1775 · battleWon:1843 · beforeBreak:1847 · breakShields:1855 · shieldTrigger:1995 · orderShieldTriggers:1998

### execLeave
stay:2470 · millCheck:2472 · shedUnder:2484 · underToDeckBottom:2499 · unflip:2509 · shedTop:2518 · seal:2530 · escape:2539 · destroySelf:2549 · shieldToGrave:2552 · forbiddenCores:2567 · faceUpShieldToGrave:2577 · avertCost:2595 · payCards:2628 · destroyOther:2658

### execEffect
draw:2762 · addManaFromDeck:2785 · addShieldFromDeck:2787 · choose:2789 · nextSummonDiscount:2794 · markUsed:2798 · deckTopTo:2803 · revealUntilSameCost:2842 · discardRandom:2863 · destroyDuplicates:2893 · seal:2911 · discardUnder:2915 · optional:2976 · opponentMay:2986 · sBack:2990 · ifChosen:3001 · repeat:3006 · chooseDest:3029 · revealTopAll:3048 · revealUntil:3075 · attachGear:3113 · buzzRenda:3143 · upToTimes:3172 · magibomber:3182 · manual:3214 · extraTurn:3226 · skipRestOfTurn:3230 · chooseName:3239 · useOnce:3259 · zoneGate:3264 · dSwitchFlip:3266 · winGame:3272 · breakShields:3276 · selfAction:3279 · turnStatic:3336 · playFree:3354 · cancelAttack:3371 · flipSelf:3378 · destroyTopCard:3399 · splitFate:3414 · castSelfTwin:3445 · castOwnTwin:3450 · atTurnEnd:3469 · useAbilityOf:3482 · godLink:3515 · godUnlink:3530 · swapGraveMana:3548 · shieldForce:3557 · dynamo:3573 · shieldPlus:3583 · handPlay:3625 · revealTopUse:3656 · ninjaChange:3687 · payMana:3707 · grSummon:3717 · afterAttack:3728 · chooseNumber:3736 · lookAtHand:3746 · tapOrUntap:3751 · fight:3769 · fightPair:3777 · gachinko:3814 · flipShieldFace:3834 · conditional:3840 · chooseOne:3845 · lookAtTop:3868 · powerMod:3870 · grantKeyword:3888 · move:3908 · bounce:3911 · toHand:3912 · shieldToHand:3913 · graveyardToHand:3914 · toMana:3915 · toGraveyard:3916 · toShield:3917 · toDeckBottom:3918 · toDeckTop:3919 · putIntoBattle:3920 · destroy:3922 · tap:3926 · untap:3928 · putSelfIntoBattle:3935 · warpSummon:3942 · shuffleDeck:3954 · graveToDeckBottom:3961 · keepOneEachToDeck:3984 · graveyardToDeck:4029 · refreshHandShields:4059 · underOrShieldPile:4090 · peekTopUse:4138 · revealTopCard:4173 · playRevealed:4216 · soulRaid:4235 · removeOwnSeals:4237 · awakenLink:4239 · shieldGamble:4242 · playFromHandFree:4262

### execMove
battle:4389 · under:4401 · deckTop:4404 · deckBottom:4416 · shieldTop:4418

### emit
CARD_DRAWN:5151 · CREATURE_SUMMONED:5156 · CREATURE_DESTROYED:5232 · CARD_MOVED:5257 · CREATURE_LEFT:5275 · ATTACK_DECLARED:5287 · CREATURE_TAPPED:5297 · SHIELD_LEFT:5304 · UNDER_LEFT:5316 · CARD_TARGETED:5323 · BLOCKED:5326 · BATTLE_WON:5331 · TURN_STARTED:5344 · TURN_ENDED:5347 · BROKE_SHIELDS:5350 · SHIELD_BROKEN:5354 · SHIELD_ADDED:5359 · CARD_DISCARDED:5363 · CARD_PLAYED:5381 · SPELL_CAST:5388

