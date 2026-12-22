---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6333行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L113 **export** interface `ApplyResult`
- L118 **export** fn `applyAction`
- L122 fn `applyOne`
- L134 **export** class `IllegalAction`
- L136 interface `Response`
- L193 **export** fn `describeTrigger`
- L203 **export** interface `PendingEffectItem`
- L215 **export** fn `pendingEffectList`
- L241 fn `civAssignable`
- L258 fn `bindSubjectFilters`
- L284 fn `bindCondition`
- L291 fn `bindEvent`
- L313 **export** class `Ctx`
- L6328 **export** fn `cancelableSource`

## メソッド

- L326 `handle`
- L441 `manualMoveByRule`
- L481 `manual`
- L489 `nextPhase`
- L496 `enterPhase`
- L502 `runPhase`
- L609 `turnSwitch`
- L650 `chargeMana`
- L663 `playCard`
- L761 `playAlt`
- L776 `payAlt`
- L842 `battleBonus`
- L856 `attack`
- L883 `respond`
- L906 `run`
- L942 `insertFront`
- L946 `flushTriggers`
- L967 `faceDownUntapped`
- L971 `offerHandTriggers`
- L1022 `pickManaToUntap`
- L1038 `gateCandidates`
- L1045 `gateReady`
- L1055 `fireZoneGates`
- L1071 `execZoneGate`
- L1114 `addTrigger`
- L1119 `execPickTrigger`
- L1145 `takeResponse`
- L1151 `effectTasks`
- L1156 `exec`
- L2139 `hasShieldTrigger`
- L2144 `execShieldTrigger`
- L2199 `spellTriggerGranted`
- L2206 `chosenCount`
- L2213 `conditionalTrigger`
- L2221 `execAttackSwap`
- L2302 `carryAttackCount`
- L2311 `stackFromBattle`
- L2342 `execCommandUnseal`
- L2399 `finalField`
- L2405 `sealsLocked`
- L2413 `sealCard`
- L2432 `afterSealRemoved`
- L2459 `crossGear`
- L2466 `godLinkHeads`
- L2482 `linkGod`
- L2492 `checkForcedAttack`
- L2497 `execLeave`
- L2865 `payCandidates`
- L2909 `execEffect`
- L4648 `useFree`
- L4695 `playFree`
- L4731 `execMove`
- L4863 `popTop`
- L4882 `faceUpShields`
- L4888 `removeFromShield`
- L4906 `placeOnShield`
- L4930 `putUnder`
- L4948 `underPlaced`
- L4954 `fireHyperspatialTriggers`
- L4969 `setTapped`
- L4977 `moveTo`
- L4987 `putEvolutionFree`
- L5034 `evolveTask`
- L5038 `putIntoBattle`
- L5060 `lookAtTop`
- L5206 `awakenLink`
- L5238 `unlink`
- L5260 `removeOwnSeals`
- L5295 `soulRaid`
- L5328 `withTargets`
- L5466 `abilityTasks`
- L5481 `fireElementEntered`
- L5491 `triggerFrom`
- L5546 `addSimultaneousSubject`
- L5557 `triggerOthers`
- L5565 `whoMatches`
- L5570 `emit`
- L5857 `random`
- L5863 `shuffle`
- L5878 `topOfDeck`
- L5883 `draw`
- L5916 `deckToGrave`
- L5923 `moveCard`
- L6103 `deckLockedBy`
- L6108 `checkStateBased`
- L6153 `gameOver`
- L6173 `sendUnderToDeckBottom`
- L6188 `avertLossFromHand`
- L6205 `avertLossDestroySelf`
- L6236 `avertLossDestroyOwn`
- L6261 `avertLossUnder`
- L6277 `avertLoss`
- L6314 `name`
- L6322 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:330 · CROSS:332 · HYPERIZE:345 · CANCEL_EFFECT:354 · CONCEDE:364 · MANUAL_MOVE:367 · MANUAL_TAP:378 · MANUAL_DRAW:383 · MANUAL_SHUFFLE:388 · MANUAL_POWER:393 · MANUAL_LOG:398 · NEXT_PHASE:408 · END_TURN:411 · CHARGE_MANA:414 · PLAY_CARD:416 · ATTACK:419 · TAP_ABILITY:421

### runPhase
start:509 · draw:562 · end:572

### exec
phase:1159 · turnSwitch:1163 · effect:1167 · denyTriggers:1186 · confirmOptional:1206 · castSpell:1223 · spellToGrave:1262 · enterBattle:1384 · leave:1689 · commandUnseal:1692 · attackSwap:1695 · attackSwapOrder:1698 · pickTrigger:1711 · stepTrigger:1714 · abilityEnd:1739 · kirifudash:1742 · attackEnd:1757 · linkRelease:1782 · hyperize:1800 · blockStep:1821 · attackResolve:1843 · battle:1868 · battleWon:1955 · beforeBreak:1959 · breakShields:1967 · shieldTrigger:2116 · orderShieldTriggers:2119

### execLeave
stay:2600 · millCheck:2602 · shedUnder:2614 · underToDeckBottom:2629 · unflip:2639 · shedTop:2648 · seal:2660 · escape:2669 · destroySelf:2679 · shieldToGrave:2682 · forbiddenCores:2697 · detachGear:2707 · faceUpShieldDown:2712 · faceUpShieldToGrave:2723 · avertCost:2741 · payCards:2774 · destroyOther:2810

### execEffect
draw:2916 · addManaFromDeck:2939 · addShieldFromDeck:2941 · choose:2949 · nextSummonDiscount:2954 · markUsed:2958 · deckTopTo:2963 · revealUntilSameCost:3017 · discardRandom:3038 · destroyDuplicates:3068 · seal:3086 · discardUnder:3090 · optional:3151 · opponentMay:3161 · sBack:3165 · ifChosen:3176 · repeat:3181 · chooseDest:3206 · revealTopAll:3225 · revealUntil:3252 · attachGear:3290 · buzzRenda:3320 · upToTimes:3349 · magibomber:3359 · crossToEvent:3389 · recross:3393 · yobinionFor:3408 · evolveOntoSelf:3419 · launcherE:3432 · lockAllBut:3457 · manual:3475 · extraTurn:3487 · skipRestOfTurn:3491 · ownerTopOrBottom:3500 · chooseName:3513 · useOnce:3533 · zoneGate:3538 · dSwitchFlip:3540 · winGame:3546 · breakShields:3550 · selfAction:3553 · turnStatic:3610 · playFree:3632 · cancelAttack:3649 · flipSelf:3656 · destroyTopCard:3677 · splitFate:3692 · castSelfTwin:3723 · castOwnTwin:3728 · atTurnEnd:3747 · useAbilityOf:3760 · godLink:3798 · godUnlink:3813 · swapGraveMana:3831 · shieldForce:3840 · dynamo:3856 · shieldPlus:3866 · handPlay:3908 · revealTopUse:3944 · ninjaChange:4033 · payMana:4053 · grSummon:4063 · afterAttack:4074 · chooseNumber:4082 · lookAtHand:4092 · tapOrUntap:4097 · fight:4115 · fightPair:4123 · gachinko:4160 · flipShieldFace:4182 · forceBlock:4188 · conditional:4192 · chooseOne:4197 · lookAtTop:4220 · mekuraidDone:4222 · powerMod:4228 · grantKeyword:4245 · move:4265 · ownerSacrifice:4267 · bounce:4272 · toHand:4273 · shieldToHand:4274 · graveyardToHand:4275 · toMana:4276 · toGraveyard:4277 · toShield:4278 · toDeckBottom:4279 · toDeckTop:4280 · putIntoBattle:4281 · destroy:4283 · tap:4287 · untap:4289 · putSelfIntoBattle:4296 · warpSummon:4303 · shuffleDeck:4315 · graveToDeckBottom:4322 · keepOneEachToDeck:4345 · graveyardToDeck:4390 · refreshHandShields:4420 · underOrShieldPile:4451 · peekTopUse:4499 · revealTopCard:4534 · playRevealed:4579 · soulRaid:4602 · removeOwnSeals:4604 · awakenLink:4606 · shieldGamble:4609 · playFromHandFree:4629

### execMove
abyss:4776 · battle:4785 · under:4801 · deckTop:4804 · deckBottom:4816 · shieldTop:4818

### emit
CARD_DRAWN:5576 · CREATURE_SUMMONED:5581 · CREATURE_DESTROYED:5657 · CARD_MOVED:5682 · CREATURE_LEFT:5714 · ATTACK_DECLARED:5726 · CREATURE_TAPPED:5740 · SHIELD_LEFT:5747 · UNDER_LEFT:5762 · CARD_TARGETED:5769 · BLOCKED:5772 · BATTLE_WON:5782 · TURN_STARTED:5795 · TURN_ENDED:5798 · BROKE_SHIELDS:5801 · SHIELD_BROKEN:5806 · SHIELD_ADDED:5811 · CARD_DISCARDED:5815 · CARD_PLAYED:5834 · SPELL_CAST:5841

