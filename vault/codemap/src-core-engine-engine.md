---
tags: [codemap, generated]
generated: 2026-12-08
---
# src/core/engine/engine.ts（5745行）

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
- L5740 **export** fn `cancelableSource`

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
- L2014 `execShieldTrigger`
- L2068 `spellTriggerGranted`
- L2075 `chosenCount`
- L2082 `conditionalTrigger`
- L2089 `execAttackSwap`
- L2171 `stackFromBattle`
- L2202 `execCommandUnseal`
- L2259 `finalField`
- L2265 `sealsLocked`
- L2273 `sealCard`
- L2292 `afterSealRemoved`
- L2315 `crossGear`
- L2322 `godLinkHeads`
- L2338 `linkGod`
- L2348 `checkForcedAttack`
- L2353 `execLeave`
- L2698 `payCandidates`
- L2741 `execEffect`
- L4234 `useFree`
- L4281 `playFree`
- L4311 `execMove`
- L4380 `popTop`
- L4399 `faceUpShields`
- L4405 `removeFromShield`
- L4423 `placeOnShield`
- L4447 `putUnder`
- L4465 `underPlaced`
- L4471 `fireHyperspatialTriggers`
- L4486 `setTapped`
- L4494 `moveTo`
- L4504 `putEvolutionFree`
- L4551 `putIntoBattle`
- L4571 `lookAtTop`
- L4702 `awakenLink`
- L4734 `unlink`
- L4756 `removeOwnSeals`
- L4791 `soulRaid`
- L4824 `withTargets`
- L4962 `abilityTasks`
- L4976 `triggerFrom`
- L5024 `triggerOthers`
- L5032 `whoMatches`
- L5037 `emit`
- L5292 `random`
- L5298 `shuffle`
- L5313 `topOfDeck`
- L5318 `draw`
- L5351 `deckToGrave`
- L5358 `moveCard`
- L5529 `deckLockedBy`
- L5534 `checkStateBased`
- L5577 `gameOver`
- L5597 `sendUnderToDeckBottom`
- L5612 `avertLossFromHand`
- L5629 `avertLossDestroySelf`
- L5660 `avertLossDestroyOwn`
- L5685 `avertLossUnder`
- L5701 `avertLoss`
- L5726 `name`
- L5734 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:300 · CROSS:302 · HYPERIZE:315 · CANCEL_EFFECT:324 · CONCEDE:334 · MANUAL_MOVE:337 · MANUAL_TAP:348 · MANUAL_DRAW:353 · MANUAL_SHUFFLE:358 · MANUAL_POWER:363 · MANUAL_LOG:368 · NEXT_PHASE:378 · END_TURN:381 · CHARGE_MANA:384 · PLAY_CARD:386 · ATTACK:389 · TAP_ABILITY:391

### runPhase
start:479 · draw:529 · end:539

### exec
phase:1110 · turnSwitch:1114 · effect:1118 · denyTriggers:1137 · confirmOptional:1157 · castSpell:1174 · spellToGrave:1193 · enterBattle:1307 · leave:1596 · commandUnseal:1599 · attackSwap:1602 · attackSwapOrder:1605 · pickTrigger:1618 · stepTrigger:1621 · abilityEnd:1646 · kirifudash:1649 · attackEnd:1664 · linkRelease:1689 · hyperize:1707 · blockStep:1728 · attackResolve:1748 · battle:1772 · battleWon:1840 · beforeBreak:1844 · breakShields:1852 · shieldTrigger:1992 · orderShieldTriggers:1995

### execLeave
stay:2456 · millCheck:2458 · shedUnder:2470 · underToDeckBottom:2485 · unflip:2495 · shedTop:2504 · seal:2516 · escape:2525 · destroySelf:2535 · shieldToGrave:2538 · forbiddenCores:2553 · faceUpShieldToGrave:2563 · avertCost:2581 · payCards:2614 · destroyOther:2644

### execEffect
draw:2748 · addManaFromDeck:2771 · addShieldFromDeck:2773 · choose:2775 · nextSummonDiscount:2780 · markUsed:2784 · deckTopTo:2789 · revealUntilSameCost:2828 · discardRandom:2849 · destroyDuplicates:2879 · seal:2897 · discardUnder:2901 · optional:2962 · opponentMay:2972 · sBack:2976 · ifChosen:2987 · repeat:2992 · chooseDest:3015 · revealTopAll:3034 · revealUntil:3061 · attachGear:3099 · buzzRenda:3129 · upToTimes:3158 · magibomber:3168 · manual:3200 · extraTurn:3212 · skipRestOfTurn:3216 · chooseName:3225 · useOnce:3245 · zoneGate:3250 · dSwitchFlip:3252 · winGame:3258 · breakShields:3262 · selfAction:3265 · turnStatic:3322 · playFree:3340 · cancelAttack:3357 · flipSelf:3364 · destroyTopCard:3385 · splitFate:3400 · castSelfTwin:3431 · castOwnTwin:3436 · atTurnEnd:3455 · useAbilityOf:3468 · godLink:3501 · godUnlink:3516 · swapGraveMana:3534 · shieldForce:3543 · dynamo:3559 · shieldPlus:3569 · handPlay:3611 · revealTopUse:3642 · ninjaChange:3673 · payMana:3693 · grSummon:3703 · afterAttack:3714 · chooseNumber:3722 · lookAtHand:3732 · tapOrUntap:3737 · fight:3755 · fightPair:3763 · gachinko:3800 · flipShieldFace:3820 · conditional:3826 · chooseOne:3831 · lookAtTop:3854 · powerMod:3856 · grantKeyword:3874 · move:3894 · bounce:3897 · toHand:3898 · shieldToHand:3899 · graveyardToHand:3900 · toMana:3901 · toGraveyard:3902 · toShield:3903 · toDeckBottom:3904 · toDeckTop:3905 · putIntoBattle:3906 · destroy:3908 · tap:3912 · untap:3914 · putSelfIntoBattle:3921 · shuffleDeck:3928 · graveToDeckBottom:3935 · keepOneEachToDeck:3958 · graveyardToDeck:4003 · refreshHandShields:4033 · underOrShieldPile:4064 · peekTopUse:4112 · revealTopCard:4147 · playRevealed:4169 · soulRaid:4188 · removeOwnSeals:4190 · awakenLink:4192 · shieldGamble:4195 · playFromHandFree:4215

### execMove
battle:4331 · under:4341 · deckTop:4344 · deckBottom:4356 · shieldTop:4358

### emit
CARD_DRAWN:5043 · CREATURE_SUMMONED:5048 · CREATURE_DESTROYED:5124 · CARD_MOVED:5149 · CREATURE_LEFT:5163 · ATTACK_DECLARED:5175 · CREATURE_TAPPED:5185 · SHIELD_LEFT:5192 · UNDER_LEFT:5204 · CARD_TARGETED:5211 · BLOCKED:5214 · BATTLE_WON:5219 · TURN_STARTED:5232 · TURN_ENDED:5235 · BROKE_SHIELDS:5238 · SHIELD_BROKEN:5242 · SHIELD_ADDED:5247 · CARD_DISCARDED:5251 · CARD_PLAYED:5269 · SPELL_CAST:5276

