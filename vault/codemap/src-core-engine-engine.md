---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5410行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L104 **export** interface `ApplyResult`
- L109 **export** fn `applyAction`
- L121 **export** class `IllegalAction`
- L123 interface `Response`
- L177 **export** fn `describeTrigger`
- L187 **export** interface `PendingEffectItem`
- L197 **export** fn `pendingEffectList`
- L217 fn `bindSubjectFilters`
- L243 fn `bindCondition`
- L250 fn `bindEvent`
- L268 **export** class `Ctx`
- L5405 **export** fn `cancelableSource`

## メソッド

- L281 `handle`
- L396 `manualMoveByRule`
- L430 `manual`
- L438 `nextPhase`
- L445 `enterPhase`
- L451 `runPhase`
- L555 `turnSwitch`
- L594 `chargeMana`
- L607 `playCard`
- L699 `playAlt`
- L714 `payAlt`
- L774 `battleBonus`
- L788 `attack`
- L814 `respond`
- L837 `run`
- L858 `insertFront`
- L862 `flushTriggers`
- L883 `offerHandTriggers`
- L929 `pickManaToUntap`
- L945 `gateCandidates`
- L952 `gateReady`
- L962 `fireZoneGates`
- L978 `execZoneGate`
- L1021 `addTrigger`
- L1026 `execPickTrigger`
- L1049 `takeResponse`
- L1055 `effectTasks`
- L1060 `exec`
- L1884 `execShieldTrigger`
- L1938 `spellTriggerGranted`
- L1945 `conditionalTrigger`
- L1951 `execAttackSwap`
- L2033 `stackFromBattle`
- L2064 `execCommandUnseal`
- L2121 `finalField`
- L2127 `sealsLocked`
- L2135 `sealCard`
- L2154 `afterSealRemoved`
- L2177 `crossGear`
- L2184 `godLinkHeads`
- L2200 `linkGod`
- L2210 `checkForcedAttack`
- L2215 `execLeave`
- L2548 `payCandidates`
- L2591 `execEffect`
- L4034 `useFree`
- L4052 `playFree`
- L4077 `execMove`
- L4144 `popTop`
- L4163 `faceUpShields`
- L4169 `removeFromShield`
- L4187 `placeOnShield`
- L4211 `putUnder`
- L4228 `setTapped`
- L4236 `moveTo`
- L4245 `putIntoBattle`
- L4265 `lookAtTop`
- L4370 `awakenLink`
- L4401 `unlink`
- L4423 `removeOwnSeals`
- L4458 `soulRaid`
- L4490 `withTargets`
- L4628 `abilityTasks`
- L4642 `triggerFrom`
- L4690 `triggerOthers`
- L4698 `whoMatches`
- L4703 `emit`
- L4957 `random`
- L4963 `shuffle`
- L4978 `topOfDeck`
- L4983 `draw`
- L5016 `deckToGrave`
- L5023 `moveCard`
- L5194 `deckLockedBy`
- L5199 `checkStateBased`
- L5242 `gameOver`
- L5262 `sendUnderToDeckBottom`
- L5277 `avertLossFromHand`
- L5294 `avertLossDestroySelf`
- L5325 `avertLossDestroyOwn`
- L5350 `avertLossUnder`
- L5366 `avertLoss`
- L5391 `name`
- L5399 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:285 · CROSS:287 · HYPERIZE:300 · CANCEL_EFFECT:309 · CONCEDE:319 · MANUAL_MOVE:322 · MANUAL_TAP:333 · MANUAL_DRAW:338 · MANUAL_SHUFFLE:343 · MANUAL_POWER:348 · MANUAL_LOG:353 · NEXT_PHASE:363 · END_TURN:366 · CHARGE_MANA:369 · PLAY_CARD:371 · ATTACK:374 · TAP_ABILITY:376

### runPhase
start:458 · draw:508 · end:518

### exec
phase:1063 · turnSwitch:1067 · effect:1071 · denyTriggers:1090 · confirmOptional:1110 · castSpell:1127 · spellToGrave:1144 · enterBattle:1223 · leave:1491 · commandUnseal:1494 · attackSwap:1497 · attackSwapOrder:1500 · pickTrigger:1513 · abilityEnd:1516 · kirifudash:1519 · attackEnd:1534 · linkRelease:1559 · hyperize:1577 · blockStep:1598 · attackResolve:1618 · battle:1642 · battleWon:1710 · beforeBreak:1714 · breakShields:1722 · shieldTrigger:1862 · orderShieldTriggers:1865

### execLeave
stay:2318 · shedUnder:2320 · underToDeckBottom:2335 · unflip:2345 · shedTop:2354 · seal:2366 · escape:2375 · destroySelf:2385 · shieldToGrave:2388 · forbiddenCores:2403 · faceUpShieldToGrave:2413 · avertCost:2431 · payCards:2464 · destroyOther:2494

### execEffect
draw:2598 · addManaFromDeck:2621 · addShieldFromDeck:2623 · choose:2625 · nextSummonDiscount:2630 · markUsed:2634 · deckTopTo:2639 · revealUntilSameCost:2678 · discardRandom:2699 · destroyDuplicates:2729 · seal:2747 · discardUnder:2751 · optional:2812 · opponentMay:2822 · sBack:2826 · ifChosen:2837 · repeat:2842 · chooseDest:2857 · revealTopAll:2876 · revealUntil:2903 · attachGear:2935 · buzzRenda:2965 · upToTimes:2994 · magibomber:3004 · manual:3036 · extraTurn:3048 · skipRestOfTurn:3052 · chooseName:3061 · useOnce:3081 · zoneGate:3086 · dSwitchFlip:3088 · winGame:3094 · breakShields:3098 · selfAction:3101 · turnStatic:3152 · playFree:3170 · cancelAttack:3174 · flipSelf:3181 · destroyTopCard:3201 · splitFate:3216 · castSelfTwin:3247 · castOwnTwin:3252 · atTurnEnd:3270 · useAbilityOf:3283 · godLink:3316 · godUnlink:3331 · swapGraveMana:3349 · shieldForce:3358 · dynamo:3374 · shieldPlus:3384 · handPlay:3426 · revealTopUse:3457 · ninjaChange:3488 · grSummon:3508 · afterAttack:3519 · chooseNumber:3527 · lookAtHand:3537 · tapOrUntap:3542 · fight:3560 · fightPair:3568 · gachinko:3605 · flipShieldFace:3625 · conditional:3631 · chooseOne:3636 · lookAtTop:3659 · powerMod:3661 · grantKeyword:3679 · move:3699 · bounce:3702 · toHand:3703 · shieldToHand:3704 · graveyardToHand:3705 · toMana:3706 · toGraveyard:3707 · toShield:3708 · toDeckBottom:3709 · toDeckTop:3710 · putIntoBattle:3711 · destroy:3713 · tap:3717 · untap:3719 · putSelfIntoBattle:3726 · shuffleDeck:3733 · graveToDeckBottom:3740 · keepOneEachToDeck:3763 · graveyardToDeck:3808 · refreshHandShields:3838 · underOrShieldPile:3869 · peekTopUse:3917 · revealTopCard:3952 · playRevealed:3974 · soulRaid:3988 · removeOwnSeals:3990 · awakenLink:3992 · shieldGamble:3995 · playFromHandFree:4015

### execMove
battle:4097 · under:4105 · deckTop:4108 · deckBottom:4120 · shieldTop:4122

### emit
CARD_DRAWN:4709 · CREATURE_SUMMONED:4714 · CREATURE_DESTROYED:4789 · CARD_MOVED:4814 · CREATURE_LEFT:4828 · ATTACK_DECLARED:4840 · CREATURE_TAPPED:4850 · SHIELD_LEFT:4857 · UNDER_LEFT:4869 · CARD_TARGETED:4876 · BLOCKED:4879 · BATTLE_WON:4884 · TURN_STARTED:4897 · TURN_ENDED:4900 · BROKE_SHIELDS:4903 · SHIELD_BROKEN:4907 · SHIELD_ADDED:4912 · CARD_DISCARDED:4916 · CARD_PLAYED:4934 · SPELL_CAST:4941

