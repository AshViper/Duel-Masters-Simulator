---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5253行）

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
- L5248 **export** fn `cancelableSource`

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
- L1855 `execShieldTrigger`
- L1908 `spellTriggerGranted`
- L1915 `conditionalTrigger`
- L1921 `execAttackSwap`
- L1991 `stackFromBattle`
- L2022 `execCommandUnseal`
- L2052 `sealCard`
- L2067 `afterSealRemoved`
- L2083 `crossGear`
- L2090 `godLinkHeads`
- L2103 `linkGod`
- L2113 `checkForcedAttack`
- L2118 `execLeave`
- L2426 `payCandidates`
- L2467 `execEffect`
- L3900 `useFree`
- L3918 `playFree`
- L3943 `execMove`
- L4010 `popTop`
- L4029 `faceUpShields`
- L4035 `removeFromShield`
- L4053 `placeOnShield`
- L4077 `putUnder`
- L4094 `setTapped`
- L4102 `moveTo`
- L4111 `putIntoBattle`
- L4131 `lookAtTop`
- L4236 `awakenLink`
- L4267 `unlink`
- L4289 `removeOwnSeals`
- L4318 `soulRaid`
- L4350 `withTargets`
- L4485 `abilityTasks`
- L4499 `triggerFrom`
- L4547 `triggerOthers`
- L4555 `whoMatches`
- L4560 `emit`
- L4813 `random`
- L4819 `shuffle`
- L4834 `topOfDeck`
- L4839 `draw`
- L4869 `deckToGrave`
- L4876 `moveCard`
- L5037 `deckLockedBy`
- L5042 `checkStateBased`
- L5085 `gameOver`
- L5105 `sendUnderToDeckBottom`
- L5120 `avertLossFromHand`
- L5137 `avertLossDestroySelf`
- L5168 `avertLossDestroyOwn`
- L5193 `avertLossUnder`
- L5209 `avertLoss`
- L5234 `name`
- L5242 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:283 · CROSS:285 · HYPERIZE:298 · CANCEL_EFFECT:307 · CONCEDE:317 · MANUAL_MOVE:320 · MANUAL_TAP:331 · MANUAL_DRAW:336 · MANUAL_SHUFFLE:341 · MANUAL_POWER:346 · MANUAL_LOG:351 · NEXT_PHASE:361 · END_TURN:364 · CHARGE_MANA:367 · PLAY_CARD:369 · ATTACK:372 · TAP_ABILITY:374

### runPhase
start:456 · draw:506 · end:516

### exec
phase:1060 · turnSwitch:1064 · effect:1068 · denyTriggers:1087 · confirmOptional:1107 · castSpell:1122 · spellToGrave:1139 · enterBattle:1218 · leave:1463 · commandUnseal:1466 · attackSwap:1469 · attackSwapOrder:1472 · pickTrigger:1485 · abilityEnd:1488 · kirifudash:1491 · attackEnd:1506 · linkRelease:1531 · hyperize:1549 · blockStep:1570 · attackResolve:1590 · battle:1614 · battleWon:1682 · beforeBreak:1686 · breakShields:1694 · shieldTrigger:1833 · orderShieldTriggers:1836

### execLeave
stay:2221 · shedUnder:2223 · underToDeckBottom:2238 · unflip:2248 · shedTop:2257 · seal:2269 · escape:2278 · destroySelf:2288 · faceUpShieldToGrave:2291 · avertCost:2309 · payCards:2342 · destroyOther:2372

### execEffect
draw:2474 · addManaFromDeck:2497 · addShieldFromDeck:2499 · choose:2501 · nextSummonDiscount:2506 · markUsed:2510 · deckTopTo:2515 · revealUntilSameCost:2554 · discardRandom:2575 · destroyDuplicates:2605 · seal:2623 · discardUnder:2627 · optional:2688 · opponentMay:2698 · sBack:2702 · ifChosen:2712 · repeat:2717 · chooseDest:2732 · revealTopAll:2751 · revealUntil:2778 · attachGear:2810 · buzzRenda:2840 · upToTimes:2869 · magibomber:2879 · manual:2911 · extraTurn:2923 · skipRestOfTurn:2927 · chooseName:2936 · useOnce:2956 · zoneGate:2961 · dSwitchFlip:2963 · winGame:2969 · breakShields:2973 · selfAction:2976 · turnStatic:3027 · playFree:3045 · flipSelf:3049 · destroyTopCard:3069 · splitFate:3084 · castSelfTwin:3115 · castOwnTwin:3120 · atTurnEnd:3138 · useAbilityOf:3151 · godLink:3184 · godUnlink:3199 · swapGraveMana:3217 · shieldForce:3226 · dynamo:3242 · shieldPlus:3252 · handPlay:3294 · revealTopUse:3324 · ninjaChange:3355 · grSummon:3374 · afterAttack:3385 · chooseNumber:3393 · lookAtHand:3403 · tapOrUntap:3408 · fight:3426 · fightPair:3434 · gachinko:3471 · flipShieldFace:3491 · conditional:3497 · chooseOne:3502 · lookAtTop:3525 · powerMod:3527 · grantKeyword:3545 · move:3565 · bounce:3568 · toHand:3569 · shieldToHand:3570 · graveyardToHand:3571 · toMana:3572 · toGraveyard:3573 · toShield:3574 · toDeckBottom:3575 · toDeckTop:3576 · putIntoBattle:3577 · destroy:3579 · tap:3583 · untap:3585 · putSelfIntoBattle:3592 · shuffleDeck:3599 · graveToDeckBottom:3606 · keepOneEachToDeck:3629 · graveyardToDeck:3674 · refreshHandShields:3704 · underOrShieldPile:3735 · peekTopUse:3783 · revealTopCard:3818 · playRevealed:3840 · soulRaid:3854 · removeOwnSeals:3856 · awakenLink:3858 · shieldGamble:3861 · playFromHandFree:3881

### execMove
battle:3963 · under:3971 · deckTop:3974 · deckBottom:3986 · shieldTop:3988

### emit
CARD_DRAWN:4566 · CREATURE_SUMMONED:4571 · CREATURE_DESTROYED:4646 · CARD_MOVED:4671 · CREATURE_LEFT:4685 · ATTACK_DECLARED:4696 · CREATURE_TAPPED:4706 · SHIELD_LEFT:4713 · UNDER_LEFT:4725 · CARD_TARGETED:4732 · BLOCKED:4735 · BATTLE_WON:4740 · TURN_STARTED:4753 · TURN_ENDED:4756 · BROKE_SHIELDS:4759 · SHIELD_BROKEN:4763 · SHIELD_ADDED:4768 · CARD_DISCARDED:4772 · CARD_PLAYED:4790 · SPELL_CAST:4797

