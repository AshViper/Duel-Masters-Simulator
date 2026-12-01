---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/engine/engine.ts（5606行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L106 **export** interface `ApplyResult`
- L111 **export** fn `applyAction`
- L123 **export** class `IllegalAction`
- L125 interface `Response`
- L179 **export** fn `describeTrigger`
- L189 **export** interface `PendingEffectItem`
- L201 **export** fn `pendingEffectList`
- L227 fn `bindSubjectFilters`
- L253 fn `bindCondition`
- L260 fn `bindEvent`
- L281 **export** class `Ctx`
- L5601 **export** fn `cancelableSource`

## メソッド

- L294 `handle`
- L409 `manualMoveByRule`
- L449 `manual`
- L457 `nextPhase`
- L464 `enterPhase`
- L470 `runPhase`
- L574 `turnSwitch`
- L613 `chargeMana`
- L626 `playCard`
- L721 `playAlt`
- L736 `payAlt`
- L799 `battleBonus`
- L813 `attack`
- L839 `respond`
- L862 `run`
- L898 `insertFront`
- L902 `flushTriggers`
- L923 `offerHandTriggers`
- L971 `pickManaToUntap`
- L987 `gateCandidates`
- L994 `gateReady`
- L1004 `fireZoneGates`
- L1020 `execZoneGate`
- L1063 `addTrigger`
- L1068 `execPickTrigger`
- L1094 `takeResponse`
- L1100 `effectTasks`
- L1105 `exec`
- L2008 `execShieldTrigger`
- L2062 `spellTriggerGranted`
- L2069 `conditionalTrigger`
- L2075 `execAttackSwap`
- L2157 `stackFromBattle`
- L2188 `execCommandUnseal`
- L2245 `finalField`
- L2251 `sealsLocked`
- L2259 `sealCard`
- L2278 `afterSealRemoved`
- L2301 `crossGear`
- L2308 `godLinkHeads`
- L2324 `linkGod`
- L2334 `checkForcedAttack`
- L2339 `execLeave`
- L2672 `payCandidates`
- L2715 `execEffect`
- L4199 `useFree`
- L4246 `playFree`
- L4271 `execMove`
- L4340 `popTop`
- L4359 `faceUpShields`
- L4365 `removeFromShield`
- L4383 `placeOnShield`
- L4407 `putUnder`
- L4424 `setTapped`
- L4432 `moveTo`
- L4441 `putIntoBattle`
- L4461 `lookAtTop`
- L4566 `awakenLink`
- L4597 `unlink`
- L4619 `removeOwnSeals`
- L4654 `soulRaid`
- L4686 `withTargets`
- L4824 `abilityTasks`
- L4838 `triggerFrom`
- L4886 `triggerOthers`
- L4894 `whoMatches`
- L4899 `emit`
- L5153 `random`
- L5159 `shuffle`
- L5174 `topOfDeck`
- L5179 `draw`
- L5212 `deckToGrave`
- L5219 `moveCard`
- L5390 `deckLockedBy`
- L5395 `checkStateBased`
- L5438 `gameOver`
- L5458 `sendUnderToDeckBottom`
- L5473 `avertLossFromHand`
- L5490 `avertLossDestroySelf`
- L5521 `avertLossDestroyOwn`
- L5546 `avertLossUnder`
- L5562 `avertLoss`
- L5587 `name`
- L5595 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:298 · CROSS:300 · HYPERIZE:313 · CANCEL_EFFECT:322 · CONCEDE:332 · MANUAL_MOVE:335 · MANUAL_TAP:346 · MANUAL_DRAW:351 · MANUAL_SHUFFLE:356 · MANUAL_POWER:361 · MANUAL_LOG:366 · NEXT_PHASE:376 · END_TURN:379 · CHARGE_MANA:382 · PLAY_CARD:384 · ATTACK:387 · TAP_ABILITY:389

### runPhase
start:477 · draw:527 · end:537

### exec
phase:1108 · turnSwitch:1112 · effect:1116 · denyTriggers:1135 · confirmOptional:1155 · castSpell:1172 · spellToGrave:1189 · enterBattle:1302 · leave:1590 · commandUnseal:1593 · attackSwap:1596 · attackSwapOrder:1599 · pickTrigger:1612 · stepTrigger:1615 · abilityEnd:1640 · kirifudash:1643 · attackEnd:1658 · linkRelease:1683 · hyperize:1701 · blockStep:1722 · attackResolve:1742 · battle:1766 · battleWon:1834 · beforeBreak:1838 · breakShields:1846 · shieldTrigger:1986 · orderShieldTriggers:1989

### execLeave
stay:2442 · shedUnder:2444 · underToDeckBottom:2459 · unflip:2469 · shedTop:2478 · seal:2490 · escape:2499 · destroySelf:2509 · shieldToGrave:2512 · forbiddenCores:2527 · faceUpShieldToGrave:2537 · avertCost:2555 · payCards:2588 · destroyOther:2618

### execEffect
draw:2722 · addManaFromDeck:2745 · addShieldFromDeck:2747 · choose:2749 · nextSummonDiscount:2754 · markUsed:2758 · deckTopTo:2763 · revealUntilSameCost:2802 · discardRandom:2823 · destroyDuplicates:2853 · seal:2871 · discardUnder:2875 · optional:2936 · opponentMay:2946 · sBack:2950 · ifChosen:2961 · repeat:2966 · chooseDest:2989 · revealTopAll:3008 · revealUntil:3035 · attachGear:3067 · buzzRenda:3097 · upToTimes:3126 · magibomber:3136 · manual:3168 · extraTurn:3180 · skipRestOfTurn:3184 · chooseName:3193 · useOnce:3213 · zoneGate:3218 · dSwitchFlip:3220 · winGame:3226 · breakShields:3230 · selfAction:3233 · turnStatic:3290 · playFree:3308 · cancelAttack:3325 · flipSelf:3332 · destroyTopCard:3352 · splitFate:3367 · castSelfTwin:3398 · castOwnTwin:3403 · atTurnEnd:3421 · useAbilityOf:3434 · godLink:3467 · godUnlink:3482 · swapGraveMana:3500 · shieldForce:3509 · dynamo:3525 · shieldPlus:3535 · handPlay:3577 · revealTopUse:3608 · ninjaChange:3639 · payMana:3659 · grSummon:3669 · afterAttack:3680 · chooseNumber:3688 · lookAtHand:3698 · tapOrUntap:3703 · fight:3721 · fightPair:3729 · gachinko:3766 · flipShieldFace:3786 · conditional:3792 · chooseOne:3797 · lookAtTop:3820 · powerMod:3822 · grantKeyword:3840 · move:3860 · bounce:3863 · toHand:3864 · shieldToHand:3865 · graveyardToHand:3866 · toMana:3867 · toGraveyard:3868 · toShield:3869 · toDeckBottom:3870 · toDeckTop:3871 · putIntoBattle:3872 · destroy:3874 · tap:3878 · untap:3880 · putSelfIntoBattle:3887 · shuffleDeck:3894 · graveToDeckBottom:3901 · keepOneEachToDeck:3924 · graveyardToDeck:3969 · refreshHandShields:3999 · underOrShieldPile:4030 · peekTopUse:4078 · revealTopCard:4113 · playRevealed:4135 · soulRaid:4153 · removeOwnSeals:4155 · awakenLink:4157 · shieldGamble:4160 · playFromHandFree:4180

### execMove
battle:4291 · under:4301 · deckTop:4304 · deckBottom:4316 · shieldTop:4318

### emit
CARD_DRAWN:4905 · CREATURE_SUMMONED:4910 · CREATURE_DESTROYED:4985 · CARD_MOVED:5010 · CREATURE_LEFT:5024 · ATTACK_DECLARED:5036 · CREATURE_TAPPED:5046 · SHIELD_LEFT:5053 · UNDER_LEFT:5065 · CARD_TARGETED:5072 · BLOCKED:5075 · BATTLE_WON:5080 · TURN_STARTED:5093 · TURN_ENDED:5096 · BROKE_SHIELDS:5099 · SHIELD_BROKEN:5103 · SHIELD_ADDED:5108 · CARD_DISCARDED:5112 · CARD_PLAYED:5130 · SPELL_CAST:5137

