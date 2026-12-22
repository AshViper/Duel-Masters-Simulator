---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6246行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L111 **export** interface `ApplyResult`
- L116 **export** fn `applyAction`
- L120 fn `applyOne`
- L132 **export** class `IllegalAction`
- L134 interface `Response`
- L191 **export** fn `describeTrigger`
- L201 **export** interface `PendingEffectItem`
- L213 **export** fn `pendingEffectList`
- L239 fn `civAssignable`
- L256 fn `bindSubjectFilters`
- L282 fn `bindCondition`
- L289 fn `bindEvent`
- L311 **export** class `Ctx`
- L6241 **export** fn `cancelableSource`

## メソッド

- L324 `handle`
- L439 `manualMoveByRule`
- L479 `manual`
- L487 `nextPhase`
- L494 `enterPhase`
- L500 `runPhase`
- L607 `turnSwitch`
- L647 `chargeMana`
- L660 `playCard`
- L758 `playAlt`
- L773 `payAlt`
- L839 `battleBonus`
- L853 `attack`
- L880 `respond`
- L903 `run`
- L939 `insertFront`
- L943 `flushTriggers`
- L964 `offerHandTriggers`
- L1012 `pickManaToUntap`
- L1028 `gateCandidates`
- L1035 `gateReady`
- L1045 `fireZoneGates`
- L1061 `execZoneGate`
- L1104 `addTrigger`
- L1109 `execPickTrigger`
- L1135 `takeResponse`
- L1141 `effectTasks`
- L1146 `exec`
- L2116 `hasShieldTrigger`
- L2121 `execShieldTrigger`
- L2176 `spellTriggerGranted`
- L2183 `chosenCount`
- L2190 `conditionalTrigger`
- L2198 `execAttackSwap`
- L2279 `carryAttackCount`
- L2288 `stackFromBattle`
- L2319 `execCommandUnseal`
- L2376 `finalField`
- L2382 `sealsLocked`
- L2390 `sealCard`
- L2409 `afterSealRemoved`
- L2436 `crossGear`
- L2443 `godLinkHeads`
- L2459 `linkGod`
- L2469 `checkForcedAttack`
- L2474 `execLeave`
- L2841 `payCandidates`
- L2885 `execEffect`
- L4602 `useFree`
- L4649 `playFree`
- L4685 `execMove`
- L4813 `popTop`
- L4832 `faceUpShields`
- L4838 `removeFromShield`
- L4856 `placeOnShield`
- L4880 `putUnder`
- L4898 `underPlaced`
- L4904 `fireHyperspatialTriggers`
- L4919 `setTapped`
- L4927 `moveTo`
- L4937 `putEvolutionFree`
- L4984 `evolveTask`
- L4988 `putIntoBattle`
- L5010 `lookAtTop`
- L5156 `awakenLink`
- L5188 `unlink`
- L5210 `removeOwnSeals`
- L5245 `soulRaid`
- L5278 `withTargets`
- L5416 `abilityTasks`
- L5431 `fireElementEntered`
- L5441 `triggerFrom`
- L5496 `addSimultaneousSubject`
- L5507 `triggerOthers`
- L5515 `whoMatches`
- L5520 `emit`
- L5788 `random`
- L5794 `shuffle`
- L5809 `topOfDeck`
- L5814 `draw`
- L5847 `deckToGrave`
- L5854 `moveCard`
- L6028 `deckLockedBy`
- L6033 `checkStateBased`
- L6078 `gameOver`
- L6098 `sendUnderToDeckBottom`
- L6113 `avertLossFromHand`
- L6130 `avertLossDestroySelf`
- L6161 `avertLossDestroyOwn`
- L6186 `avertLossUnder`
- L6202 `avertLoss`
- L6227 `name`
- L6235 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:328 · CROSS:330 · HYPERIZE:343 · CANCEL_EFFECT:352 · CONCEDE:362 · MANUAL_MOVE:365 · MANUAL_TAP:376 · MANUAL_DRAW:381 · MANUAL_SHUFFLE:386 · MANUAL_POWER:391 · MANUAL_LOG:396 · NEXT_PHASE:406 · END_TURN:409 · CHARGE_MANA:412 · PLAY_CARD:414 · ATTACK:417 · TAP_ABILITY:419

### runPhase
start:507 · draw:560 · end:570

### exec
phase:1149 · turnSwitch:1153 · effect:1157 · denyTriggers:1176 · confirmOptional:1196 · castSpell:1213 · spellToGrave:1252 · enterBattle:1374 · leave:1666 · commandUnseal:1669 · attackSwap:1672 · attackSwapOrder:1675 · pickTrigger:1688 · stepTrigger:1691 · abilityEnd:1716 · kirifudash:1719 · attackEnd:1734 · linkRelease:1759 · hyperize:1777 · blockStep:1798 · attackResolve:1820 · battle:1845 · battleWon:1932 · beforeBreak:1936 · breakShields:1944 · shieldTrigger:2093 · orderShieldTriggers:2096

### execLeave
stay:2577 · millCheck:2579 · shedUnder:2591 · underToDeckBottom:2606 · unflip:2616 · shedTop:2625 · seal:2637 · escape:2646 · destroySelf:2656 · shieldToGrave:2659 · forbiddenCores:2674 · detachGear:2684 · faceUpShieldDown:2689 · faceUpShieldToGrave:2700 · avertCost:2718 · payCards:2751 · destroyOther:2787

### execEffect
draw:2892 · addManaFromDeck:2915 · addShieldFromDeck:2917 · choose:2925 · nextSummonDiscount:2930 · markUsed:2934 · deckTopTo:2939 · revealUntilSameCost:2993 · discardRandom:3014 · destroyDuplicates:3044 · seal:3062 · discardUnder:3066 · optional:3127 · opponentMay:3137 · sBack:3141 · ifChosen:3152 · repeat:3157 · chooseDest:3182 · revealTopAll:3201 · revealUntil:3228 · attachGear:3266 · buzzRenda:3296 · upToTimes:3325 · magibomber:3335 · crossToEvent:3365 · recross:3369 · yobinionFor:3384 · evolveOntoSelf:3395 · launcherE:3408 · lockAllBut:3433 · manual:3451 · extraTurn:3463 · skipRestOfTurn:3467 · chooseName:3476 · useOnce:3496 · zoneGate:3501 · dSwitchFlip:3503 · winGame:3509 · breakShields:3513 · selfAction:3516 · turnStatic:3573 · playFree:3591 · cancelAttack:3608 · flipSelf:3615 · destroyTopCard:3636 · splitFate:3651 · castSelfTwin:3682 · castOwnTwin:3687 · atTurnEnd:3706 · useAbilityOf:3719 · godLink:3757 · godUnlink:3772 · swapGraveMana:3790 · shieldForce:3799 · dynamo:3815 · shieldPlus:3825 · handPlay:3867 · revealTopUse:3898 · ninjaChange:3987 · payMana:4007 · grSummon:4017 · afterAttack:4028 · chooseNumber:4036 · lookAtHand:4046 · tapOrUntap:4051 · fight:4069 · fightPair:4077 · gachinko:4114 · flipShieldFace:4136 · forceBlock:4142 · conditional:4146 · chooseOne:4151 · lookAtTop:4174 · mekuraidDone:4176 · powerMod:4182 · grantKeyword:4199 · move:4219 · ownerSacrifice:4221 · bounce:4226 · toHand:4227 · shieldToHand:4228 · graveyardToHand:4229 · toMana:4230 · toGraveyard:4231 · toShield:4232 · toDeckBottom:4233 · toDeckTop:4234 · putIntoBattle:4235 · destroy:4237 · tap:4241 · untap:4243 · putSelfIntoBattle:4250 · warpSummon:4257 · shuffleDeck:4269 · graveToDeckBottom:4276 · keepOneEachToDeck:4299 · graveyardToDeck:4344 · refreshHandShields:4374 · underOrShieldPile:4405 · peekTopUse:4453 · revealTopCard:4488 · playRevealed:4533 · soulRaid:4556 · removeOwnSeals:4558 · awakenLink:4560 · shieldGamble:4563 · playFromHandFree:4583

### execMove
abyss:4730 · battle:4739 · under:4755 · deckTop:4758 · deckBottom:4770 · shieldTop:4772

### emit
CARD_DRAWN:5526 · CREATURE_SUMMONED:5531 · CREATURE_DESTROYED:5607 · CARD_MOVED:5632 · CREATURE_LEFT:5650 · ATTACK_DECLARED:5662 · CREATURE_TAPPED:5672 · SHIELD_LEFT:5679 · UNDER_LEFT:5693 · CARD_TARGETED:5700 · BLOCKED:5703 · BATTLE_WON:5713 · TURN_STARTED:5726 · TURN_ENDED:5729 · BROKE_SHIELDS:5732 · SHIELD_BROKEN:5737 · SHIELD_ADDED:5742 · CARD_DISCARDED:5746 · CARD_PLAYED:5765 · SPELL_CAST:5772

