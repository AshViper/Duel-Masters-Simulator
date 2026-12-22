---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6241行）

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
- L6236 **export** fn `cancelableSource`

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
- L834 `battleBonus`
- L848 `attack`
- L875 `respond`
- L898 `run`
- L934 `insertFront`
- L938 `flushTriggers`
- L959 `offerHandTriggers`
- L1007 `pickManaToUntap`
- L1023 `gateCandidates`
- L1030 `gateReady`
- L1040 `fireZoneGates`
- L1056 `execZoneGate`
- L1099 `addTrigger`
- L1104 `execPickTrigger`
- L1130 `takeResponse`
- L1136 `effectTasks`
- L1141 `exec`
- L2111 `hasShieldTrigger`
- L2116 `execShieldTrigger`
- L2171 `spellTriggerGranted`
- L2178 `chosenCount`
- L2185 `conditionalTrigger`
- L2193 `execAttackSwap`
- L2274 `carryAttackCount`
- L2283 `stackFromBattle`
- L2314 `execCommandUnseal`
- L2371 `finalField`
- L2377 `sealsLocked`
- L2385 `sealCard`
- L2404 `afterSealRemoved`
- L2431 `crossGear`
- L2438 `godLinkHeads`
- L2454 `linkGod`
- L2464 `checkForcedAttack`
- L2469 `execLeave`
- L2836 `payCandidates`
- L2880 `execEffect`
- L4597 `useFree`
- L4644 `playFree`
- L4680 `execMove`
- L4808 `popTop`
- L4827 `faceUpShields`
- L4833 `removeFromShield`
- L4851 `placeOnShield`
- L4875 `putUnder`
- L4893 `underPlaced`
- L4899 `fireHyperspatialTriggers`
- L4914 `setTapped`
- L4922 `moveTo`
- L4932 `putEvolutionFree`
- L4979 `evolveTask`
- L4983 `putIntoBattle`
- L5005 `lookAtTop`
- L5151 `awakenLink`
- L5183 `unlink`
- L5205 `removeOwnSeals`
- L5240 `soulRaid`
- L5273 `withTargets`
- L5411 `abilityTasks`
- L5426 `fireElementEntered`
- L5436 `triggerFrom`
- L5491 `addSimultaneousSubject`
- L5502 `triggerOthers`
- L5510 `whoMatches`
- L5515 `emit`
- L5783 `random`
- L5789 `shuffle`
- L5804 `topOfDeck`
- L5809 `draw`
- L5842 `deckToGrave`
- L5849 `moveCard`
- L6023 `deckLockedBy`
- L6028 `checkStateBased`
- L6073 `gameOver`
- L6093 `sendUnderToDeckBottom`
- L6108 `avertLossFromHand`
- L6125 `avertLossDestroySelf`
- L6156 `avertLossDestroyOwn`
- L6181 `avertLossUnder`
- L6197 `avertLoss`
- L6222 `name`
- L6230 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:323 · CROSS:325 · HYPERIZE:338 · CANCEL_EFFECT:347 · CONCEDE:357 · MANUAL_MOVE:360 · MANUAL_TAP:371 · MANUAL_DRAW:376 · MANUAL_SHUFFLE:381 · MANUAL_POWER:386 · MANUAL_LOG:391 · NEXT_PHASE:401 · END_TURN:404 · CHARGE_MANA:407 · PLAY_CARD:409 · ATTACK:412 · TAP_ABILITY:414

### runPhase
start:502 · draw:555 · end:565

### exec
phase:1144 · turnSwitch:1148 · effect:1152 · denyTriggers:1171 · confirmOptional:1191 · castSpell:1208 · spellToGrave:1247 · enterBattle:1369 · leave:1661 · commandUnseal:1664 · attackSwap:1667 · attackSwapOrder:1670 · pickTrigger:1683 · stepTrigger:1686 · abilityEnd:1711 · kirifudash:1714 · attackEnd:1729 · linkRelease:1754 · hyperize:1772 · blockStep:1793 · attackResolve:1815 · battle:1840 · battleWon:1927 · beforeBreak:1931 · breakShields:1939 · shieldTrigger:2088 · orderShieldTriggers:2091

### execLeave
stay:2572 · millCheck:2574 · shedUnder:2586 · underToDeckBottom:2601 · unflip:2611 · shedTop:2620 · seal:2632 · escape:2641 · destroySelf:2651 · shieldToGrave:2654 · forbiddenCores:2669 · detachGear:2679 · faceUpShieldDown:2684 · faceUpShieldToGrave:2695 · avertCost:2713 · payCards:2746 · destroyOther:2782

### execEffect
draw:2887 · addManaFromDeck:2910 · addShieldFromDeck:2912 · choose:2920 · nextSummonDiscount:2925 · markUsed:2929 · deckTopTo:2934 · revealUntilSameCost:2988 · discardRandom:3009 · destroyDuplicates:3039 · seal:3057 · discardUnder:3061 · optional:3122 · opponentMay:3132 · sBack:3136 · ifChosen:3147 · repeat:3152 · chooseDest:3177 · revealTopAll:3196 · revealUntil:3223 · attachGear:3261 · buzzRenda:3291 · upToTimes:3320 · magibomber:3330 · crossToEvent:3360 · recross:3364 · yobinionFor:3379 · evolveOntoSelf:3390 · launcherE:3403 · lockAllBut:3428 · manual:3446 · extraTurn:3458 · skipRestOfTurn:3462 · chooseName:3471 · useOnce:3491 · zoneGate:3496 · dSwitchFlip:3498 · winGame:3504 · breakShields:3508 · selfAction:3511 · turnStatic:3568 · playFree:3586 · cancelAttack:3603 · flipSelf:3610 · destroyTopCard:3631 · splitFate:3646 · castSelfTwin:3677 · castOwnTwin:3682 · atTurnEnd:3701 · useAbilityOf:3714 · godLink:3752 · godUnlink:3767 · swapGraveMana:3785 · shieldForce:3794 · dynamo:3810 · shieldPlus:3820 · handPlay:3862 · revealTopUse:3893 · ninjaChange:3982 · payMana:4002 · grSummon:4012 · afterAttack:4023 · chooseNumber:4031 · lookAtHand:4041 · tapOrUntap:4046 · fight:4064 · fightPair:4072 · gachinko:4109 · flipShieldFace:4131 · forceBlock:4137 · conditional:4141 · chooseOne:4146 · lookAtTop:4169 · mekuraidDone:4171 · powerMod:4177 · grantKeyword:4194 · move:4214 · ownerSacrifice:4216 · bounce:4221 · toHand:4222 · shieldToHand:4223 · graveyardToHand:4224 · toMana:4225 · toGraveyard:4226 · toShield:4227 · toDeckBottom:4228 · toDeckTop:4229 · putIntoBattle:4230 · destroy:4232 · tap:4236 · untap:4238 · putSelfIntoBattle:4245 · warpSummon:4252 · shuffleDeck:4264 · graveToDeckBottom:4271 · keepOneEachToDeck:4294 · graveyardToDeck:4339 · refreshHandShields:4369 · underOrShieldPile:4400 · peekTopUse:4448 · revealTopCard:4483 · playRevealed:4528 · soulRaid:4551 · removeOwnSeals:4553 · awakenLink:4555 · shieldGamble:4558 · playFromHandFree:4578

### execMove
abyss:4725 · battle:4734 · under:4750 · deckTop:4753 · deckBottom:4765 · shieldTop:4767

### emit
CARD_DRAWN:5521 · CREATURE_SUMMONED:5526 · CREATURE_DESTROYED:5602 · CARD_MOVED:5627 · CREATURE_LEFT:5645 · ATTACK_DECLARED:5657 · CREATURE_TAPPED:5667 · SHIELD_LEFT:5674 · UNDER_LEFT:5688 · CARD_TARGETED:5695 · BLOCKED:5698 · BATTLE_WON:5708 · TURN_STARTED:5721 · TURN_ENDED:5724 · BROKE_SHIELDS:5727 · SHIELD_BROKEN:5732 · SHIELD_ADDED:5737 · CARD_DISCARDED:5741 · CARD_PLAYED:5760 · SPELL_CAST:5767

