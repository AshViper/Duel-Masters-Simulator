---
tags: [codemap, generated]
generated: 2026-12-08
---
# src/core/engine/engine.ts（5804行）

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
- L5799 **export** fn `cancelableSource`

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
- L2015 `execShieldTrigger`
- L2069 `spellTriggerGranted`
- L2076 `chosenCount`
- L2083 `conditionalTrigger`
- L2090 `execAttackSwap`
- L2170 `carryAttackCount`
- L2179 `stackFromBattle`
- L2210 `execCommandUnseal`
- L2267 `finalField`
- L2273 `sealsLocked`
- L2281 `sealCard`
- L2300 `afterSealRemoved`
- L2323 `crossGear`
- L2330 `godLinkHeads`
- L2346 `linkGod`
- L2356 `checkForcedAttack`
- L2361 `execLeave`
- L2706 `payCandidates`
- L2749 `execEffect`
- L4253 `useFree`
- L4300 `playFree`
- L4330 `execMove`
- L4412 `popTop`
- L4431 `faceUpShields`
- L4437 `removeFromShield`
- L4455 `placeOnShield`
- L4479 `putUnder`
- L4497 `underPlaced`
- L4503 `fireHyperspatialTriggers`
- L4518 `setTapped`
- L4526 `moveTo`
- L4536 `putEvolutionFree`
- L4583 `evolveTask`
- L4587 `putIntoBattle`
- L4609 `lookAtTop`
- L4740 `awakenLink`
- L4772 `unlink`
- L4794 `removeOwnSeals`
- L4829 `soulRaid`
- L4862 `withTargets`
- L5000 `abilityTasks`
- L5014 `triggerFrom`
- L5068 `addSimultaneousSubject`
- L5079 `triggerOthers`
- L5087 `whoMatches`
- L5092 `emit`
- L5351 `random`
- L5357 `shuffle`
- L5372 `topOfDeck`
- L5377 `draw`
- L5410 `deckToGrave`
- L5417 `moveCard`
- L5588 `deckLockedBy`
- L5593 `checkStateBased`
- L5636 `gameOver`
- L5656 `sendUnderToDeckBottom`
- L5671 `avertLossFromHand`
- L5688 `avertLossDestroySelf`
- L5719 `avertLossDestroyOwn`
- L5744 `avertLossUnder`
- L5760 `avertLoss`
- L5785 `name`
- L5793 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:300 · CROSS:302 · HYPERIZE:315 · CANCEL_EFFECT:324 · CONCEDE:334 · MANUAL_MOVE:337 · MANUAL_TAP:348 · MANUAL_DRAW:353 · MANUAL_SHUFFLE:358 · MANUAL_POWER:363 · MANUAL_LOG:368 · NEXT_PHASE:378 · END_TURN:381 · CHARGE_MANA:384 · PLAY_CARD:386 · ATTACK:389 · TAP_ABILITY:391

### runPhase
start:479 · draw:529 · end:539

### exec
phase:1110 · turnSwitch:1114 · effect:1118 · denyTriggers:1137 · confirmOptional:1157 · castSpell:1174 · spellToGrave:1193 · enterBattle:1307 · leave:1597 · commandUnseal:1600 · attackSwap:1603 · attackSwapOrder:1606 · pickTrigger:1619 · stepTrigger:1622 · abilityEnd:1647 · kirifudash:1650 · attackEnd:1665 · linkRelease:1690 · hyperize:1708 · blockStep:1729 · attackResolve:1749 · battle:1773 · battleWon:1841 · beforeBreak:1845 · breakShields:1853 · shieldTrigger:1993 · orderShieldTriggers:1996

### execLeave
stay:2464 · millCheck:2466 · shedUnder:2478 · underToDeckBottom:2493 · unflip:2503 · shedTop:2512 · seal:2524 · escape:2533 · destroySelf:2543 · shieldToGrave:2546 · forbiddenCores:2561 · faceUpShieldToGrave:2571 · avertCost:2589 · payCards:2622 · destroyOther:2652

### execEffect
draw:2756 · addManaFromDeck:2779 · addShieldFromDeck:2781 · choose:2783 · nextSummonDiscount:2788 · markUsed:2792 · deckTopTo:2797 · revealUntilSameCost:2836 · discardRandom:2857 · destroyDuplicates:2887 · seal:2905 · discardUnder:2909 · optional:2970 · opponentMay:2980 · sBack:2984 · ifChosen:2995 · repeat:3000 · chooseDest:3023 · revealTopAll:3042 · revealUntil:3069 · attachGear:3107 · buzzRenda:3137 · upToTimes:3166 · magibomber:3176 · manual:3208 · extraTurn:3220 · skipRestOfTurn:3224 · chooseName:3233 · useOnce:3253 · zoneGate:3258 · dSwitchFlip:3260 · winGame:3266 · breakShields:3270 · selfAction:3273 · turnStatic:3330 · playFree:3348 · cancelAttack:3365 · flipSelf:3372 · destroyTopCard:3393 · splitFate:3408 · castSelfTwin:3439 · castOwnTwin:3444 · atTurnEnd:3463 · useAbilityOf:3476 · godLink:3509 · godUnlink:3524 · swapGraveMana:3542 · shieldForce:3551 · dynamo:3567 · shieldPlus:3577 · handPlay:3619 · revealTopUse:3650 · ninjaChange:3681 · payMana:3701 · grSummon:3711 · afterAttack:3722 · chooseNumber:3730 · lookAtHand:3740 · tapOrUntap:3745 · fight:3763 · fightPair:3771 · gachinko:3808 · flipShieldFace:3828 · conditional:3834 · chooseOne:3839 · lookAtTop:3862 · powerMod:3864 · grantKeyword:3882 · move:3902 · bounce:3905 · toHand:3906 · shieldToHand:3907 · graveyardToHand:3908 · toMana:3909 · toGraveyard:3910 · toShield:3911 · toDeckBottom:3912 · toDeckTop:3913 · putIntoBattle:3914 · destroy:3916 · tap:3920 · untap:3922 · putSelfIntoBattle:3929 · warpSummon:3936 · shuffleDeck:3948 · graveToDeckBottom:3955 · keepOneEachToDeck:3978 · graveyardToDeck:4023 · refreshHandShields:4053 · underOrShieldPile:4084 · peekTopUse:4132 · revealTopCard:4167 · playRevealed:4188 · soulRaid:4207 · removeOwnSeals:4209 · awakenLink:4211 · shieldGamble:4214 · playFromHandFree:4234

### execMove
battle:4361 · under:4373 · deckTop:4376 · deckBottom:4388 · shieldTop:4390

### emit
CARD_DRAWN:5098 · CREATURE_SUMMONED:5103 · CREATURE_DESTROYED:5179 · CARD_MOVED:5204 · CREATURE_LEFT:5222 · ATTACK_DECLARED:5234 · CREATURE_TAPPED:5244 · SHIELD_LEFT:5251 · UNDER_LEFT:5263 · CARD_TARGETED:5270 · BLOCKED:5273 · BATTLE_WON:5278 · TURN_STARTED:5291 · TURN_ENDED:5294 · BROKE_SHIELDS:5297 · SHIELD_BROKEN:5301 · SHIELD_ADDED:5306 · CARD_DISCARDED:5310 · CARD_PLAYED:5328 · SPELL_CAST:5335

