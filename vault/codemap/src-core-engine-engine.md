---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5282行）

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
- L5277 **export** fn `cancelableSource`

## メソッド

- L279 `handle`
- L394 `manualMoveByRule`
- L428 `manual`
- L436 `nextPhase`
- L443 `enterPhase`
- L449 `runPhase`
- L553 `turnSwitch`
- L591 `chargeMana`
- L604 `playCard`
- L696 `playAlt`
- L711 `payAlt`
- L771 `battleBonus`
- L785 `attack`
- L811 `respond`
- L834 `run`
- L855 `insertFront`
- L859 `flushTriggers`
- L880 `offerHandTriggers`
- L926 `pickManaToUntap`
- L942 `gateCandidates`
- L949 `gateReady`
- L959 `fireZoneGates`
- L975 `execZoneGate`
- L1018 `addTrigger`
- L1023 `execPickTrigger`
- L1046 `takeResponse`
- L1052 `effectTasks`
- L1057 `exec`
- L1878 `execShieldTrigger`
- L1931 `spellTriggerGranted`
- L1938 `conditionalTrigger`
- L1944 `execAttackSwap`
- L2014 `stackFromBattle`
- L2045 `execCommandUnseal`
- L2075 `sealCard`
- L2090 `afterSealRemoved`
- L2106 `crossGear`
- L2113 `godLinkHeads`
- L2129 `linkGod`
- L2139 `checkForcedAttack`
- L2144 `execLeave`
- L2452 `payCandidates`
- L2493 `execEffect`
- L3926 `useFree`
- L3944 `playFree`
- L3969 `execMove`
- L4036 `popTop`
- L4055 `faceUpShields`
- L4061 `removeFromShield`
- L4079 `placeOnShield`
- L4103 `putUnder`
- L4120 `setTapped`
- L4128 `moveTo`
- L4137 `putIntoBattle`
- L4157 `lookAtTop`
- L4262 `awakenLink`
- L4293 `unlink`
- L4315 `removeOwnSeals`
- L4344 `soulRaid`
- L4376 `withTargets`
- L4511 `abilityTasks`
- L4525 `triggerFrom`
- L4573 `triggerOthers`
- L4581 `whoMatches`
- L4586 `emit`
- L4839 `random`
- L4845 `shuffle`
- L4860 `topOfDeck`
- L4865 `draw`
- L4898 `deckToGrave`
- L4905 `moveCard`
- L5066 `deckLockedBy`
- L5071 `checkStateBased`
- L5114 `gameOver`
- L5134 `sendUnderToDeckBottom`
- L5149 `avertLossFromHand`
- L5166 `avertLossDestroySelf`
- L5197 `avertLossDestroyOwn`
- L5222 `avertLossUnder`
- L5238 `avertLoss`
- L5263 `name`
- L5271 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:283 · CROSS:285 · HYPERIZE:298 · CANCEL_EFFECT:307 · CONCEDE:317 · MANUAL_MOVE:320 · MANUAL_TAP:331 · MANUAL_DRAW:336 · MANUAL_SHUFFLE:341 · MANUAL_POWER:346 · MANUAL_LOG:351 · NEXT_PHASE:361 · END_TURN:364 · CHARGE_MANA:367 · PLAY_CARD:369 · ATTACK:372 · TAP_ABILITY:374

### runPhase
start:456 · draw:506 · end:516

### exec
phase:1060 · turnSwitch:1064 · effect:1068 · denyTriggers:1087 · confirmOptional:1107 · castSpell:1122 · spellToGrave:1139 · enterBattle:1218 · leave:1486 · commandUnseal:1489 · attackSwap:1492 · attackSwapOrder:1495 · pickTrigger:1508 · abilityEnd:1511 · kirifudash:1514 · attackEnd:1529 · linkRelease:1554 · hyperize:1572 · blockStep:1593 · attackResolve:1613 · battle:1637 · battleWon:1705 · beforeBreak:1709 · breakShields:1717 · shieldTrigger:1856 · orderShieldTriggers:1859

### execLeave
stay:2247 · shedUnder:2249 · underToDeckBottom:2264 · unflip:2274 · shedTop:2283 · seal:2295 · escape:2304 · destroySelf:2314 · faceUpShieldToGrave:2317 · avertCost:2335 · payCards:2368 · destroyOther:2398

### execEffect
draw:2500 · addManaFromDeck:2523 · addShieldFromDeck:2525 · choose:2527 · nextSummonDiscount:2532 · markUsed:2536 · deckTopTo:2541 · revealUntilSameCost:2580 · discardRandom:2601 · destroyDuplicates:2631 · seal:2649 · discardUnder:2653 · optional:2714 · opponentMay:2724 · sBack:2728 · ifChosen:2738 · repeat:2743 · chooseDest:2758 · revealTopAll:2777 · revealUntil:2804 · attachGear:2836 · buzzRenda:2866 · upToTimes:2895 · magibomber:2905 · manual:2937 · extraTurn:2949 · skipRestOfTurn:2953 · chooseName:2962 · useOnce:2982 · zoneGate:2987 · dSwitchFlip:2989 · winGame:2995 · breakShields:2999 · selfAction:3002 · turnStatic:3053 · playFree:3071 · flipSelf:3075 · destroyTopCard:3095 · splitFate:3110 · castSelfTwin:3141 · castOwnTwin:3146 · atTurnEnd:3164 · useAbilityOf:3177 · godLink:3210 · godUnlink:3225 · swapGraveMana:3243 · shieldForce:3252 · dynamo:3268 · shieldPlus:3278 · handPlay:3320 · revealTopUse:3350 · ninjaChange:3381 · grSummon:3400 · afterAttack:3411 · chooseNumber:3419 · lookAtHand:3429 · tapOrUntap:3434 · fight:3452 · fightPair:3460 · gachinko:3497 · flipShieldFace:3517 · conditional:3523 · chooseOne:3528 · lookAtTop:3551 · powerMod:3553 · grantKeyword:3571 · move:3591 · bounce:3594 · toHand:3595 · shieldToHand:3596 · graveyardToHand:3597 · toMana:3598 · toGraveyard:3599 · toShield:3600 · toDeckBottom:3601 · toDeckTop:3602 · putIntoBattle:3603 · destroy:3605 · tap:3609 · untap:3611 · putSelfIntoBattle:3618 · shuffleDeck:3625 · graveToDeckBottom:3632 · keepOneEachToDeck:3655 · graveyardToDeck:3700 · refreshHandShields:3730 · underOrShieldPile:3761 · peekTopUse:3809 · revealTopCard:3844 · playRevealed:3866 · soulRaid:3880 · removeOwnSeals:3882 · awakenLink:3884 · shieldGamble:3887 · playFromHandFree:3907

### execMove
battle:3989 · under:3997 · deckTop:4000 · deckBottom:4012 · shieldTop:4014

### emit
CARD_DRAWN:4592 · CREATURE_SUMMONED:4597 · CREATURE_DESTROYED:4672 · CARD_MOVED:4697 · CREATURE_LEFT:4711 · ATTACK_DECLARED:4722 · CREATURE_TAPPED:4732 · SHIELD_LEFT:4739 · UNDER_LEFT:4751 · CARD_TARGETED:4758 · BLOCKED:4761 · BATTLE_WON:4766 · TURN_STARTED:4779 · TURN_ENDED:4782 · BROKE_SHIELDS:4785 · SHIELD_BROKEN:4789 · SHIELD_ADDED:4794 · CARD_DISCARDED:4798 · CARD_PLAYED:4816 · SPELL_CAST:4823

