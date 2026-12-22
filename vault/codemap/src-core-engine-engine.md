---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6646行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L114 **export** interface `ApplyResult`
- L119 **export** fn `applyAction`
- L123 fn `applyOne`
- L135 **export** class `IllegalAction`
- L137 interface `Response`
- L195 **export** fn `describeTrigger`
- L205 **export** interface `PendingEffectItem`
- L217 **export** fn `pendingEffectList`
- L243 fn `civAssignable`
- L260 fn `bindSubjectFilters`
- L286 fn `bindCondition`
- L293 fn `bindEvent`
- L317 **export** class `Ctx`
- L6641 **export** fn `cancelableSource`

## メソッド

- L330 `handle`
- L445 `manualMoveByRule`
- L485 `manual`
- L493 `nextPhase`
- L500 `enterPhase`
- L506 `runPhase`
- L629 `turnSwitch`
- L673 `chargeMana`
- L686 `playCard`
- L784 `playAlt`
- L799 `payAlt`
- L866 `battleBonus`
- L880 `attack`
- L907 `respond`
- L930 `run`
- L966 `insertFront`
- L970 `flushTriggers`
- L991 `faceDownUntapped`
- L995 `offerHandTriggers`
- L1046 `pickManaToUntap`
- L1062 `gateCandidates`
- L1069 `gateReady`
- L1079 `fireZoneGates`
- L1095 `execZoneGate`
- L1138 `addTrigger`
- L1143 `execPickTrigger`
- L1169 `takeResponse`
- L1175 `effectTasks`
- L1180 `exec`
- L2196 `hasShieldTrigger`
- L2201 `execShieldTrigger`
- L2259 `spellTriggerGranted`
- L2266 `chosenCount`
- L2273 `conditionalTrigger`
- L2281 `execAttackSwap`
- L2362 `carryAttackCount`
- L2371 `stackFromBattle`
- L2402 `execCommandUnseal`
- L2459 `finalField`
- L2465 `sealsLocked`
- L2473 `sealCard`
- L2492 `afterSealRemoved`
- L2520 `crossGear`
- L2527 `godLinkHeads`
- L2543 `linkGod`
- L2553 `checkForcedAttack`
- L2558 `execLeave`
- L2929 `payCandidates`
- L2973 `execEffect`
- L4849 `useFree`
- L4896 `playFree`
- L4932 `execMove`
- L5068 `popTop`
- L5087 `faceUpShields`
- L5093 `removeFromShield`
- L5111 `placeOnShield`
- L5134 `putUnder`
- L5159 `underPlaced`
- L5165 `fireHyperspatialTriggers`
- L5180 `setTapped`
- L5188 `moveTo`
- L5198 `putEvolutionFree`
- L5245 `evolveTask`
- L5249 `putIntoBattle`
- L5271 `lookAtTop`
- L5420 `awakenLink`
- L5452 `unlink`
- L5474 `removeOwnSeals`
- L5509 `soulRaid`
- L5542 `withTargets`
- L5695 `abilityTasks`
- L5711 `fireElementEntered`
- L5721 `triggerFrom`
- L5776 `addSimultaneousSubject`
- L5788 `untapCreature`
- L5798 `graveWatchers`
- L5802 `awake`
- L5806 `triggerOthers`
- L5814 `whoMatches`
- L5819 `emit`
- L6142 `random`
- L6148 `shuffle`
- L6163 `topOfDeck`
- L6168 `draw`
- L6203 `deckToGrave`
- L6213 `moveCard`
- L6410 `deckLockedBy`
- L6415 `checkStateBased`
- L6460 `gameOver`
- L6480 `sendUnderToDeckBottom`
- L6495 `avertLossFromHand`
- L6512 `avertLossDestroySelf`
- L6549 `avertLossDestroyOwn`
- L6574 `avertLossUnder`
- L6590 `avertLoss`
- L6627 `name`
- L6635 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:334 · CROSS:336 · HYPERIZE:349 · CANCEL_EFFECT:358 · CONCEDE:368 · MANUAL_MOVE:371 · MANUAL_TAP:382 · MANUAL_DRAW:387 · MANUAL_SHUFFLE:392 · MANUAL_POWER:397 · MANUAL_LOG:402 · NEXT_PHASE:412 · END_TURN:415 · CHARGE_MANA:418 · PLAY_CARD:420 · ATTACK:423 · TAP_ABILITY:425

### runPhase
start:513 · draw:576 · end:586

### exec
phase:1183 · turnSwitch:1187 · effect:1191 · denyTriggers:1210 · confirmOptional:1230 · castSpell:1250 · spellToGrave:1291 · enterBattle:1422 · leave:1739 · commandUnseal:1742 · attackSwap:1745 · attackSwapOrder:1748 · pickTrigger:1761 · stepTrigger:1764 · abilityEnd:1789 · kirifudash:1792 · attackEnd:1807 · linkRelease:1832 · hyperize:1850 · blockStep:1871 · attackResolve:1899 · battle:1924 · battleWon:2011 · beforeBreak:2015 · breakShields:2023 · shieldTrigger:2173 · orderShieldTriggers:2176

### execLeave
stay:2661 · millCheck:2663 · shedUnder:2675 · underToDeckBottom:2690 · unflip:2700 · shedTop:2709 · seal:2721 · escape:2730 · selfToMana:2740 · destroySelf:2743 · shieldToGrave:2746 · forbiddenCores:2761 · detachGear:2771 · faceUpShieldDown:2776 · faceUpShieldToGrave:2787 · avertCost:2805 · payCards:2838 · destroyOther:2874

### execEffect
draw:2980 · addManaFromDeck:3013 · addShieldFromDeck:3015 · choose:3023 · nextSummonDiscount:3028 · markUsed:3032 · deckTopTo:3037 · revealUntilSameCost:3093 · discardRandom:3114 · destroyDuplicates:3149 · seal:3167 · discardUnder:3171 · optional:3232 · opponentMay:3242 · sBack:3246 · ifChosen:3257 · repeat:3262 · chooseDest:3287 · revealTopAll:3307 · revealUntil:3334 · attachGear:3372 · buzzRenda:3402 · upToTimes:3431 · magibomber:3441 · crossToEvent:3471 · recross:3475 · yobinionFor:3490 · evolveOntoSelf:3501 · launcherE:3514 · lockAllBut:3539 · manual:3557 · extraTurn:3569 · skipRestOfTurn:3573 · ownerTopOrBottom:3582 · chooseName:3595 · useOnce:3615 · zoneGate:3620 · dSwitchFlip:3622 · winGame:3628 · breakShields:3632 · selfAction:3635 · turnStatic:3692 · playFree:3714 · cancelAttack:3731 · flipSelf:3738 · destroyTopCard:3759 · splitFate:3774 · castSelfTwin:3805 · castOwnTwin:3810 · atNextTurnStart:3829 · atTurnEnd:3830 · useAbilityOf:3843 · godLink:3881 · godUnlink:3896 · swapGraveMana:3914 · shieldForce:3923 · dynamo:3939 · shieldPlus:3949 · handPlay:3991 · revealTopUse:4027 · ninjaChange:4116 · payMana:4136 · grSummon:4146 · afterAttack:4157 · unlockHyper:4165 · drawWhenDestroyed:4170 · protectBelowChosen:4174 · ownerChoose:4181 · chooseNumber:4193 · lookAtHand:4203 · tapOrUntap:4208 · fight:4226 · fightPair:4234 · gachinko:4271 · flipShieldFace:4293 · forceBlock:4299 · conditional:4303 · chooseOne:4308 · lookAtTop:4339 · redirectAttack:4341 · enterFromGrave:4356 · castManaTwins:4359 · mekuraidDone:4395 · powerMod:4401 · grantKeyword:4421 · move:4441 · ownerSacrifice:4443 · bounce:4448 · toHand:4449 · shieldToHand:4450 · graveyardToHand:4451 · toMana:4452 · toGraveyard:4453 · toShield:4454 · toDeckBottom:4455 · toDeckTop:4456 · putIntoBattle:4457 · destroy:4459 · tap:4467 · untap:4469 · turnFaceDown:4476 · putSelfIntoBattle:4481 · warpSummon:4488 · shuffleDeck:4500 · graveToDeckBottom:4507 · keepOneEachToDeck:4530 · graveyardToDeck:4575 · refreshHandShields:4605 · selfUnder:4636 · underOrShieldPile:4649 · peekTopUse:4697 · revealTopCard:4732 · playRevealed:4777 · soulRaid:4800 · removeOwnSeals:4802 · awakenLink:4804 · shieldGamble:4807 · playFromHandFree:4827

### execMove
abyss:4977 · battle:4986 · under:5004 · deckTop:5007 · deckBottom:5019 · shieldTop:5021

### emit
CARD_DRAWN:5825 · CREATURE_SUMMONED:5830 · CREATURE_DESTROYED:5921 · CARD_MOVED:5960 · CREATURE_LEFT:5997 · ATTACK_DECLARED:6009 · CREATURE_TAPPED:6023 · SHIELD_LEFT:6030 · UNDER_LEFT:6045 · CARD_TARGETED:6052 · BLOCKED:6055 · BATTLE_WON:6066 · TURN_STARTED:6079 · TURN_ENDED:6082 · BROKE_SHIELDS:6085 · SHIELD_BROKEN:6090 · SHIELD_ADDED:6095 · CARD_DISCARDED:6100 · CARD_PLAYED:6119 · SPELL_CAST:6126

