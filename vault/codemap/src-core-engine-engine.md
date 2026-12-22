---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6382行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L114 **export** interface `ApplyResult`
- L119 **export** fn `applyAction`
- L123 fn `applyOne`
- L135 **export** class `IllegalAction`
- L137 interface `Response`
- L194 **export** fn `describeTrigger`
- L204 **export** interface `PendingEffectItem`
- L216 **export** fn `pendingEffectList`
- L242 fn `civAssignable`
- L259 fn `bindSubjectFilters`
- L285 fn `bindCondition`
- L292 fn `bindEvent`
- L315 **export** class `Ctx`
- L6377 **export** fn `cancelableSource`

## メソッド

- L328 `handle`
- L443 `manualMoveByRule`
- L483 `manual`
- L491 `nextPhase`
- L498 `enterPhase`
- L504 `runPhase`
- L617 `turnSwitch`
- L658 `chargeMana`
- L671 `playCard`
- L769 `playAlt`
- L784 `payAlt`
- L851 `battleBonus`
- L865 `attack`
- L892 `respond`
- L915 `run`
- L951 `insertFront`
- L955 `flushTriggers`
- L976 `faceDownUntapped`
- L980 `offerHandTriggers`
- L1031 `pickManaToUntap`
- L1047 `gateCandidates`
- L1054 `gateReady`
- L1064 `fireZoneGates`
- L1080 `execZoneGate`
- L1123 `addTrigger`
- L1128 `execPickTrigger`
- L1154 `takeResponse`
- L1160 `effectTasks`
- L1165 `exec`
- L2149 `hasShieldTrigger`
- L2154 `execShieldTrigger`
- L2209 `spellTriggerGranted`
- L2216 `chosenCount`
- L2223 `conditionalTrigger`
- L2231 `execAttackSwap`
- L2312 `carryAttackCount`
- L2321 `stackFromBattle`
- L2352 `execCommandUnseal`
- L2409 `finalField`
- L2415 `sealsLocked`
- L2423 `sealCard`
- L2442 `afterSealRemoved`
- L2469 `crossGear`
- L2476 `godLinkHeads`
- L2492 `linkGod`
- L2502 `checkForcedAttack`
- L2507 `execLeave`
- L2875 `payCandidates`
- L2919 `execEffect`
- L4673 `useFree`
- L4720 `playFree`
- L4756 `execMove`
- L4889 `popTop`
- L4908 `faceUpShields`
- L4914 `removeFromShield`
- L4932 `placeOnShield`
- L4956 `putUnder`
- L4974 `underPlaced`
- L4980 `fireHyperspatialTriggers`
- L4995 `setTapped`
- L5003 `moveTo`
- L5013 `putEvolutionFree`
- L5060 `evolveTask`
- L5064 `putIntoBattle`
- L5086 `lookAtTop`
- L5233 `awakenLink`
- L5265 `unlink`
- L5287 `removeOwnSeals`
- L5322 `soulRaid`
- L5355 `withTargets`
- L5493 `abilityTasks`
- L5508 `fireElementEntered`
- L5519 `fireUntapped`
- L5525 `triggerFrom`
- L5580 `addSimultaneousSubject`
- L5591 `triggerOthers`
- L5599 `whoMatches`
- L5604 `emit`
- L5906 `random`
- L5912 `shuffle`
- L5927 `topOfDeck`
- L5932 `draw`
- L5965 `deckToGrave`
- L5972 `moveCard`
- L6152 `deckLockedBy`
- L6157 `checkStateBased`
- L6202 `gameOver`
- L6222 `sendUnderToDeckBottom`
- L6237 `avertLossFromHand`
- L6254 `avertLossDestroySelf`
- L6285 `avertLossDestroyOwn`
- L6310 `avertLossUnder`
- L6326 `avertLoss`
- L6363 `name`
- L6371 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:332 · CROSS:334 · HYPERIZE:347 · CANCEL_EFFECT:356 · CONCEDE:366 · MANUAL_MOVE:369 · MANUAL_TAP:380 · MANUAL_DRAW:385 · MANUAL_SHUFFLE:390 · MANUAL_POWER:395 · MANUAL_LOG:400 · NEXT_PHASE:410 · END_TURN:413 · CHARGE_MANA:416 · PLAY_CARD:418 · ATTACK:421 · TAP_ABILITY:423

### runPhase
start:511 · draw:569 · end:579

### exec
phase:1168 · turnSwitch:1172 · effect:1176 · denyTriggers:1195 · confirmOptional:1215 · castSpell:1232 · spellToGrave:1271 · enterBattle:1393 · leave:1698 · commandUnseal:1701 · attackSwap:1704 · attackSwapOrder:1707 · pickTrigger:1720 · stepTrigger:1723 · abilityEnd:1748 · kirifudash:1751 · attackEnd:1766 · linkRelease:1791 · hyperize:1809 · blockStep:1830 · attackResolve:1852 · battle:1877 · battleWon:1964 · beforeBreak:1968 · breakShields:1976 · shieldTrigger:2126 · orderShieldTriggers:2129

### execLeave
stay:2610 · millCheck:2612 · shedUnder:2624 · underToDeckBottom:2639 · unflip:2649 · shedTop:2658 · seal:2670 · escape:2679 · destroySelf:2689 · shieldToGrave:2692 · forbiddenCores:2707 · detachGear:2717 · faceUpShieldDown:2722 · faceUpShieldToGrave:2733 · avertCost:2751 · payCards:2784 · destroyOther:2820

### execEffect
draw:2926 · addManaFromDeck:2954 · addShieldFromDeck:2956 · choose:2964 · nextSummonDiscount:2969 · markUsed:2973 · deckTopTo:2978 · revealUntilSameCost:3032 · discardRandom:3053 · destroyDuplicates:3083 · seal:3101 · discardUnder:3105 · optional:3166 · opponentMay:3176 · sBack:3180 · ifChosen:3191 · repeat:3196 · chooseDest:3221 · revealTopAll:3240 · revealUntil:3267 · attachGear:3305 · buzzRenda:3335 · upToTimes:3364 · magibomber:3374 · crossToEvent:3404 · recross:3408 · yobinionFor:3423 · evolveOntoSelf:3434 · launcherE:3447 · lockAllBut:3472 · manual:3490 · extraTurn:3502 · skipRestOfTurn:3506 · ownerTopOrBottom:3515 · chooseName:3528 · useOnce:3548 · zoneGate:3553 · dSwitchFlip:3555 · winGame:3561 · breakShields:3565 · selfAction:3568 · turnStatic:3625 · playFree:3647 · cancelAttack:3664 · flipSelf:3671 · destroyTopCard:3692 · splitFate:3707 · castSelfTwin:3738 · castOwnTwin:3743 · atTurnEnd:3762 · useAbilityOf:3775 · godLink:3813 · godUnlink:3828 · swapGraveMana:3846 · shieldForce:3855 · dynamo:3871 · shieldPlus:3881 · handPlay:3923 · revealTopUse:3959 · ninjaChange:4048 · payMana:4068 · grSummon:4078 · afterAttack:4089 · rememberChosen:4097 · chooseNumber:4100 · lookAtHand:4110 · tapOrUntap:4115 · fight:4133 · fightPair:4141 · gachinko:4178 · flipShieldFace:4200 · forceBlock:4206 · conditional:4210 · chooseOne:4215 · lookAtTop:4238 · mekuraidDone:4240 · powerMod:4246 · grantKeyword:4264 · move:4284 · ownerSacrifice:4286 · bounce:4291 · toHand:4292 · shieldToHand:4293 · graveyardToHand:4294 · toMana:4295 · toGraveyard:4296 · toShield:4297 · toDeckBottom:4298 · toDeckTop:4299 · putIntoBattle:4300 · destroy:4302 · tap:4310 · untap:4312 · putSelfIntoBattle:4321 · warpSummon:4328 · shuffleDeck:4340 · graveToDeckBottom:4347 · keepOneEachToDeck:4370 · graveyardToDeck:4415 · refreshHandShields:4445 · underOrShieldPile:4476 · peekTopUse:4524 · revealTopCard:4559 · playRevealed:4604 · soulRaid:4627 · removeOwnSeals:4629 · awakenLink:4631 · shieldGamble:4634 · playFromHandFree:4654

### execMove
abyss:4801 · battle:4810 · under:4827 · deckTop:4830 · deckBottom:4842 · shieldTop:4844

### emit
CARD_DRAWN:5610 · CREATURE_SUMMONED:5615 · CREATURE_DESTROYED:5706 · CARD_MOVED:5731 · CREATURE_LEFT:5763 · ATTACK_DECLARED:5775 · CREATURE_TAPPED:5789 · SHIELD_LEFT:5796 · UNDER_LEFT:5811 · CARD_TARGETED:5818 · BLOCKED:5821 · BATTLE_WON:5831 · TURN_STARTED:5844 · TURN_ENDED:5847 · BROKE_SHIELDS:5850 · SHIELD_BROKEN:5855 · SHIELD_ADDED:5860 · CARD_DISCARDED:5864 · CARD_PLAYED:5883 · SPELL_CAST:5890

