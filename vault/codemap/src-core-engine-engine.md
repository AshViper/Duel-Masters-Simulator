---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6195行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L110 **export** interface `ApplyResult`
- L115 **export** fn `applyAction`
- L127 **export** class `IllegalAction`
- L129 interface `Response`
- L186 **export** fn `describeTrigger`
- L196 **export** interface `PendingEffectItem`
- L208 **export** fn `pendingEffectList`
- L234 fn `civAssignable`
- L251 fn `bindSubjectFilters`
- L277 fn `bindCondition`
- L284 fn `bindEvent`
- L306 **export** class `Ctx`
- L6190 **export** fn `cancelableSource`

## メソッド

- L319 `handle`
- L434 `manualMoveByRule`
- L474 `manual`
- L482 `nextPhase`
- L489 `enterPhase`
- L495 `runPhase`
- L602 `turnSwitch`
- L642 `chargeMana`
- L655 `playCard`
- L753 `playAlt`
- L768 `payAlt`
- L833 `battleBonus`
- L847 `attack`
- L874 `respond`
- L897 `run`
- L933 `insertFront`
- L937 `flushTriggers`
- L958 `offerHandTriggers`
- L1006 `pickManaToUntap`
- L1022 `gateCandidates`
- L1029 `gateReady`
- L1039 `fireZoneGates`
- L1055 `execZoneGate`
- L1098 `addTrigger`
- L1103 `execPickTrigger`
- L1129 `takeResponse`
- L1135 `effectTasks`
- L1140 `exec`
- L2091 `hasShieldTrigger`
- L2096 `execShieldTrigger`
- L2151 `spellTriggerGranted`
- L2158 `chosenCount`
- L2165 `conditionalTrigger`
- L2173 `execAttackSwap`
- L2254 `carryAttackCount`
- L2263 `stackFromBattle`
- L2294 `execCommandUnseal`
- L2351 `finalField`
- L2357 `sealsLocked`
- L2365 `sealCard`
- L2384 `afterSealRemoved`
- L2411 `crossGear`
- L2418 `godLinkHeads`
- L2434 `linkGod`
- L2444 `checkForcedAttack`
- L2449 `execLeave`
- L2816 `payCandidates`
- L2860 `execEffect`
- L4555 `useFree`
- L4602 `playFree`
- L4638 `execMove`
- L4762 `popTop`
- L4781 `faceUpShields`
- L4787 `removeFromShield`
- L4805 `placeOnShield`
- L4829 `putUnder`
- L4847 `underPlaced`
- L4853 `fireHyperspatialTriggers`
- L4868 `setTapped`
- L4876 `moveTo`
- L4886 `putEvolutionFree`
- L4933 `evolveTask`
- L4937 `putIntoBattle`
- L4959 `lookAtTop`
- L5105 `awakenLink`
- L5137 `unlink`
- L5159 `removeOwnSeals`
- L5194 `soulRaid`
- L5227 `withTargets`
- L5365 `abilityTasks`
- L5380 `fireElementEntered`
- L5390 `triggerFrom`
- L5445 `addSimultaneousSubject`
- L5456 `triggerOthers`
- L5464 `whoMatches`
- L5469 `emit`
- L5737 `random`
- L5743 `shuffle`
- L5758 `topOfDeck`
- L5763 `draw`
- L5796 `deckToGrave`
- L5803 `moveCard`
- L5977 `deckLockedBy`
- L5982 `checkStateBased`
- L6027 `gameOver`
- L6047 `sendUnderToDeckBottom`
- L6062 `avertLossFromHand`
- L6079 `avertLossDestroySelf`
- L6110 `avertLossDestroyOwn`
- L6135 `avertLossUnder`
- L6151 `avertLoss`
- L6176 `name`
- L6184 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:323 · CROSS:325 · HYPERIZE:338 · CANCEL_EFFECT:347 · CONCEDE:357 · MANUAL_MOVE:360 · MANUAL_TAP:371 · MANUAL_DRAW:376 · MANUAL_SHUFFLE:381 · MANUAL_POWER:386 · MANUAL_LOG:391 · NEXT_PHASE:401 · END_TURN:404 · CHARGE_MANA:407 · PLAY_CARD:409 · ATTACK:412 · TAP_ABILITY:414

### runPhase
start:502 · draw:555 · end:565

### exec
phase:1143 · turnSwitch:1147 · effect:1151 · denyTriggers:1170 · confirmOptional:1190 · castSpell:1207 · spellToGrave:1246 · enterBattle:1368 · leave:1660 · commandUnseal:1663 · attackSwap:1666 · attackSwapOrder:1669 · pickTrigger:1682 · stepTrigger:1685 · abilityEnd:1710 · kirifudash:1713 · attackEnd:1728 · linkRelease:1753 · hyperize:1771 · blockStep:1792 · attackResolve:1812 · battle:1837 · battleWon:1907 · beforeBreak:1911 · breakShields:1919 · shieldTrigger:2068 · orderShieldTriggers:2071

### execLeave
stay:2552 · millCheck:2554 · shedUnder:2566 · underToDeckBottom:2581 · unflip:2591 · shedTop:2600 · seal:2612 · escape:2621 · destroySelf:2631 · shieldToGrave:2634 · forbiddenCores:2649 · detachGear:2659 · faceUpShieldDown:2664 · faceUpShieldToGrave:2675 · avertCost:2693 · payCards:2726 · destroyOther:2762

### execEffect
draw:2867 · addManaFromDeck:2890 · addShieldFromDeck:2892 · choose:2900 · nextSummonDiscount:2905 · markUsed:2909 · deckTopTo:2914 · revealUntilSameCost:2953 · discardRandom:2974 · destroyDuplicates:3004 · seal:3022 · discardUnder:3026 · optional:3087 · opponentMay:3097 · sBack:3101 · ifChosen:3112 · repeat:3117 · chooseDest:3142 · revealTopAll:3161 · revealUntil:3188 · attachGear:3226 · buzzRenda:3256 · upToTimes:3285 · magibomber:3295 · crossToEvent:3325 · recross:3329 · yobinionFor:3344 · evolveOntoSelf:3355 · launcherE:3368 · lockAllBut:3393 · manual:3411 · extraTurn:3423 · skipRestOfTurn:3427 · chooseName:3436 · useOnce:3456 · zoneGate:3461 · dSwitchFlip:3463 · winGame:3469 · breakShields:3473 · selfAction:3476 · turnStatic:3533 · playFree:3551 · cancelAttack:3568 · flipSelf:3575 · destroyTopCard:3596 · splitFate:3611 · castSelfTwin:3642 · castOwnTwin:3647 · atTurnEnd:3666 · useAbilityOf:3679 · godLink:3717 · godUnlink:3732 · swapGraveMana:3750 · shieldForce:3759 · dynamo:3775 · shieldPlus:3785 · handPlay:3827 · revealTopUse:3858 · ninjaChange:3947 · payMana:3967 · grSummon:3977 · afterAttack:3988 · chooseNumber:3996 · lookAtHand:4006 · tapOrUntap:4011 · fight:4029 · fightPair:4037 · gachinko:4074 · flipShieldFace:4096 · conditional:4102 · chooseOne:4107 · lookAtTop:4130 · mekuraidDone:4132 · powerMod:4138 · grantKeyword:4156 · move:4176 · bounce:4179 · toHand:4180 · shieldToHand:4181 · graveyardToHand:4182 · toMana:4183 · toGraveyard:4184 · toShield:4185 · toDeckBottom:4186 · toDeckTop:4187 · putIntoBattle:4188 · destroy:4190 · tap:4194 · untap:4196 · putSelfIntoBattle:4203 · warpSummon:4210 · shuffleDeck:4222 · graveToDeckBottom:4229 · keepOneEachToDeck:4252 · graveyardToDeck:4297 · refreshHandShields:4327 · underOrShieldPile:4358 · peekTopUse:4406 · revealTopCard:4441 · playRevealed:4486 · soulRaid:4509 · removeOwnSeals:4511 · awakenLink:4513 · shieldGamble:4516 · playFromHandFree:4536

### execMove
abyss:4683 · battle:4692 · under:4704 · deckTop:4707 · deckBottom:4719 · shieldTop:4721

### emit
CARD_DRAWN:5475 · CREATURE_SUMMONED:5480 · CREATURE_DESTROYED:5556 · CARD_MOVED:5581 · CREATURE_LEFT:5599 · ATTACK_DECLARED:5611 · CREATURE_TAPPED:5621 · SHIELD_LEFT:5628 · UNDER_LEFT:5642 · CARD_TARGETED:5649 · BLOCKED:5652 · BATTLE_WON:5662 · TURN_STARTED:5675 · TURN_ENDED:5678 · BROKE_SHIELDS:5681 · SHIELD_BROKEN:5686 · SHIELD_ADDED:5691 · CARD_DISCARDED:5695 · CARD_PLAYED:5714 · SPELL_CAST:5721

