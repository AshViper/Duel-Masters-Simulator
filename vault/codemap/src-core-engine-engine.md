---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（9517行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L117 **export** interface `ApplyResult`
- L122 **export** fn `applyAction`
- L126 fn `applyOne`
- L141 **export** class `IllegalAction`
- L143 interface `Response`
- L210 **export** fn `describeTrigger`
- L220 **export** interface `PendingEffectItem`
- L232 **export** fn `pendingEffectList`
- L258 fn `civAssignable`
- L275 fn `bindSubjectFilters`
- L307 fn `bindCondition`
- L314 fn `bindEvent`
- L344 **export** class `Ctx`
- L9512 **export** fn `cancelableSource`

## メソッド

- L357 `handle`
- L472 `manualMoveByRule`
- L512 `manual`
- L520 `nextPhase`
- L527 `enterPhase`
- L533 `runPhase`
- L679 `turnSwitch`
- L736 `chargeMana`
- L749 `auraAttached`
- L759 `playCard`
- L872 `picksOwnShields`
- L878 `playAlt`
- L898 `payAlt`
- L986 `battleBonus`
- L1003 `attack`
- L1034 `respond`
- L1057 `run`
- L1093 `insertFront`
- L1097 `flushTriggers`
- L1118 `faceDownUntapped`
- L1122 `offerHandTriggers`
- L1173 `pickManaToUntap`
- L1189 `gateCandidates`
- L1196 `gateReady`
- L1206 `fireZoneGates`
- L1222 `execZoneGate`
- L1265 `addTrigger`
- L1270 `execPickTrigger`
- L1296 `takeResponse`
- L1303 `holdDiscard`
- L1316 `noteUse`
- L1321 `effectTasks`
- L1326 `exec`
- L2733 `hasShieldTrigger`
- L2739 `execShieldTrigger`
- L2797 `spellTriggerGranted`
- L2804 `chosenCount`
- L2811 `conditionalTrigger`
- L2820 `execAttackSwap`
- L2904 `carryAttackCount`
- L2913 `stackFromBattle`
- L2944 `execCommandUnseal`
- L3001 `finalField`
- L3007 `sealsLocked`
- L3015 `sealCard`
- L3034 `afterSealRemoved`
- L3062 `crossGear`
- L3069 `godLinkHeads`
- L3086 `linkGod`
- L3097 `checkForcedAttack`
- L3103 `gearFromUnder`
- L3120 `godHead`
- L3124 `execLeave`
- L3584 `payCandidates`
- L3639 `execEffect`
- L7402 `useFree`
- L7449 `playFree`
- L7486 `execMove`
- L7625 `popTop`
- L7648 `faceUpShields`
- L7654 `removeFromShield`
- L7672 `placeOnShield`
- L7695 `putUnder`
- L7721 `deckLookReplaced`
- L7728 `underPlaced`
- L7734 `fireHyperspatialTriggers`
- L7749 `setTapped`
- L7758 `moveTo`
- L7768 `putEvolutionFree`
- L7815 `evolveTask`
- L7819 `putIntoBattle`
- L7841 `lookAtTop`
- L7997 `awakenLink`
- L8032 `equipEvolveLink`
- L8067 `unlink`
- L8089 `removeOwnSeals`
- L8124 `soulRaid`
- L8157 `withTargets`
- L8331 `abilityTasks`
- L8347 `fireElementEntered`
- L8357 `doublesLeave`
- L8363 `triggerFrom`
- L8431 `addSimultaneousSubject`
- L8443 `untapCreature`
- L8459 `graveWatchers`
- L8463 `awake`
- L8468 `triggerOthers`
- L8476 `whoMatches`
- L8481 `emit`
- L8848 `random`
- L8854 `shuffle`
- L8869 `topOfDeck`
- L8874 `draw`
- L8936 `deckToGrave`
- L8946 `shieldStays`
- L8950 `moveCard`
- L9236 `deckLockedBy`
- L9241 `checkStateBased`
- L9297 `gameOver`
- L9323 `sendUnderToDeckBottom`
- L9338 `avertLossFromHand`
- L9355 `avertLossDestroySelf`
- L9392 `avertLossDestroyOwn`
- L9438 `avertLossUnder`
- L9454 `avertLoss`
- L9498 `name`
- L9506 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:361 · CROSS:363 · HYPERIZE:376 · CANCEL_EFFECT:385 · CONCEDE:395 · MANUAL_MOVE:398 · MANUAL_TAP:409 · MANUAL_DRAW:414 · MANUAL_SHUFFLE:419 · MANUAL_POWER:424 · MANUAL_LOG:429 · NEXT_PHASE:439 · END_TURN:442 · CHARGE_MANA:445 · PLAY_CARD:447 · ATTACK:450 · TAP_ABILITY:452

### runPhase
start:540 · draw:624 · end:634

### exec
phase:1329 · elseMana:1333 · costPick:1343 · turnSwitch:1365 · effect:1369 · denyTriggers:1398 · confirmOptional:1418 · castSpell:1438 · spellToGrave:1539 · enterBattle:1707 · leave:2062 · commandUnseal:2065 · attackSwap:2068 · attackSwapOrder:2071 · pickTrigger:2084 · stepTrigger:2087 · abilityEnd:2112 · kirifudash:2115 · attackEnd:2131 · linkRelease:2174 · hyperize:2192 · blockStep:2213 · attackResolve:2241 · battle:2268 · battleWon:2418 · beforeBreak:2422 · breakShields:2430 · shieldTrigger:2710 · orderShieldTriggers:2713

### execLeave
stay:3262 · flipSource:3264 · foeBreaksShield:3270 · releaseCellToHyper:3274 · tapSelf:3287 · millCheck:3290 · shedUnder:3302 · underToDeckBottom:3317 · gearBack:3327 · awakenSelf:3337 · unflip:3340 · shedTop:3354 · seal:3368 · escape:3377 · selfToMana:3387 · destroySelf:3390 · shieldToGrave:3393 · forbiddenCores:3408 · detachGear:3418 · faceUpShieldDown:3423 · faceUpShieldToGrave:3434 · avertCost:3452 · payCards:3485 · destroyOther:3522

### execEffect
draw:3646 · addManaFromDeck:3679 · addShieldFromDeck:3681 · choose:3689 · nextSummonDiscount:3694 · sealSelf:3698 · drawPerManaCivThenBottom:3701 · drawExtra:3709 · peekTopPlay:3712 · manaThenReveal:3724 · gStrikeUsed:3741 · kingCombine:3744 · gachinkoPlay:3756 · twinSpellsThenEnter:3777 · swapElementMana:3799 · markUsed:3826 · deckTopTo:3831 · revealUntilSameCost:3890 · discardRandom:3912 · discardSwap:3951 · paidSummon:3977 · searchEvolveOntoSource:4001 · revealTopMulticolor:4021 · kingSpellDone:4028 · destroyDuplicates:4032 · seal:4050 · repeatSummonTriggers:4054 · parityLock:4061 · stackTwo:4071 · linkGods:4093 · lockSpellCost:4117 · gachinkoRepeat:4127 · revealDistinctTypes:4154 · markUsed:4175 · lockSpellCiv:4178 · graveAuraByDestroyedCost:4195 · grTopToBottom:4212 · untapFormerUnder:4224 · underRandomToGrave:4228 · discardUnder:4242 · optional:4303 · opponentMay:4313 · sBack:4317 · ifChosen:4328 · repeat:4333 · chooseDest:4362 · revealTopAll:4382 · revealUntil:4409 · revealPairByDiscard:4460 · returnThisSpell:4470 · soulRelease:4473 · winIfLastUnder:4491 · extraTurnPerTop:4499 · moveUnderMany:4506 · revealTopLure:4542 · markCreature:4570 · swapShieldDeckTop:4574 · splitPiles:4601 · raceTopThree:4625 · tuckUnder:4655 · flipAll:4672 · flipChosenPsychic:4682 · lockCostOfChosen:4697 · hyperPerChosenCost:4708 · equipChosenWeapon:4713 · attachGear:4738 · buzzRenda:4768 · upToTimes:4808 · magibomber:4818 · attachSelfToAttacker:4852 · lookAttachAura:4857 · grPerOtherAura:4893 · moveAura:4902 · grPerExcess:4908 · recastSelf:4913 · kirikoSpells:4919 · jojoMax:4959 · magiFight:4967 · auraFromGrave:4973 · blockedFoeDown:4979 · revealUntilDestroySmaller:4984 · tapManaQuake:4995 · revealFoePickBury:5019 · budgetPutFromManaGrave:5034 · revealAllRacePutOne:5058 · holdInHyperspatial:5083 · returnHeld:5088 · equipFromHyper:5096 · chooseRace:5122 · revealSpellsUnderSelf:5140 · castSpellUnderSelf:5152 · sabakiZ:5170 · tamaseedsBecomeCreatures:5176 · zeronLink:5179 · zeronBirth:5188 · zeroFoePower:5202 · civBury:5205 · buryOrdered:5230 · voidChoice:5245 · voidPut:5281 · crossSelf:5294 · mustAttackDestroy:5296 · underShield:5303 · crossToEvent:5321 · recross:5325 · yobinionFor:5340 · evolveOntoSelf:5351 · launcherE:5378 · lockAllBut:5403 · manual:5421 · extraTurn:5433 · skipRestOfTurn:5438 · ownerTopOrBottom:5447 · chooseName:5460 · useOnce:5480 · zoneGate:5485 · dSwitchFlip:5487 · winGame:5493 · breakShields:5497 · selfAction:5500 · turnStatic:5557 · playFree:5585 · cancelAttack:5602 · flipSelf:5609 · destroyTopCard:5632 · splitFate:5647 · castSelfTwin:5678 · castOwnTwin:5683 · atNextTurnStart:5702 · atTurnEnd:5703 · useAbilityOf:5716 · godLink:5754 · godUnlink:5769 · swapGraveMana:5787 · shieldForce:5796 · dynamo:5812 · shieldPlus:5823 · handPlay:5865 · revealTopUse:5901 · ninjaChange:5991 · payMana:6011 · nextUseDiscount:6022 · reorderGr:6025 · peekTopVivid:6038 · auraFromMana:6056 · gatherAuras:6070 · moveAuraToOtherGr:6071 · destroyHostAfterBlock:6091 · revealDistinctRaces:6100 · chooseUntap:6120 · countOlUse:6133 · grSummon:6141 · afterAttack:6152 · unlockHyper:6160 · drawWhenDestroyed:6165 · protectBelowChosen:6169 · ownerChoose:6176 · deckSpellDuel:6188 · stealSpells:6217 · noUntapWhileSource:6239 · pickEachCivFromGrave:6244 · revealMatching:6264 · doubleNextEnterTrigger:6287 · borrowAbilities:6290 · bottomThenEvolveSelf:6298 · skipNextUntap:6308 · shuffleElement:6311 · chooseNumber:6324 · lookAtHand:6334 · tapOrUntap:6339 · millFoeUntilCreature:6357 · civPick:6379 · echoFoeHand:6414 · popcorn:6444 · duelistLink:6469 · foeManaZero:6497 · breakAllButChosen:6500 · markLeaveIfAttacked:6506 · bottomAndRevive:6509 · revealPerHit:6526 · holdTappedBySource:6533 · unblockedDynamoBreak:6536 · revealSpellToCast:6540 · foePicksMyHand:6557 · deckSameNameForChosen:6569 · colorlessExtraBreak:6574 · revealPick:6581 · handUnderCreature:6610 · formerAurasToHand:6624 · grPickSummon:6627 · formerUnderToHand:6646 · foeBuryFaceUp:6649 · loseGame:6668 · putSelfFromHand:6671 · fight:6674 · fightPair:6683 · gachinko:6720 · flipShieldFace:6746 · forceBlock:6752 · conditional:6756 · chooseOne:6761 · lookAtTop:6795 · pickAttackTarget:6798 · redirectAttack:6814 · putSelfOnto:6829 · becomeChosen:6842 · lockAttackUpToChosenCost:6851 · enterFromGrave:6858 · castManaTwins:6861 · mekuraidDone:6897 · powerMod:6903 · grantKeyword:6925 · move:6948 · ownerSacrifice:6950 · bounce:6955 · toHand:6956 · shieldToHand:6957 · graveyardToHand:6958 · toMana:6959 · toGraveyard:6960 · toShield:6961 · toDeckBottom:6962 · toDeckTop:6963 · putIntoBattle:6964 · destroy:6966 · ignoreStayThisTurn:6974 · tap:6977 · untap:6983 · turnFaceDown:6990 · putSelfIntoBattle:6995 · warpSummon:7002 · shuffleDeck:7014 · graveToDeckBottom:7021 · keepOneEachToDeck:7044 · graveyardToDeck:7095 · refreshHandShields:7125 · selfUnder:7156 · underOrShieldPile:7169 · revealTopUseOr:7217 · peekTopUse:7234 · revealTopCard:7269 · playRevealed:7326 · soulRaid:7349 · removeOwnSeals:7351 · equipEvolveLink:7353 · awakenLink:7356 · shieldGamble:7359 · playFromHandFree:7379

### execMove
abyss:7531 · battle:7540 · under:7560 · deckTop:7563 · deckBottom:7575 · shieldTop:7577

### emit
CARD_DRAWN:8487 · CREATURE_SUMMONED:8493 · CREATURE_DESTROYED:8585 · CARD_MOVED:8634 · CREATURE_LEFT:8673 · ATTACK_DECLARED:8685 · CREATURE_TAPPED:8710 · SHIELD_LEFT:8721 · UNDER_LEFT:8736 · CARD_TARGETED:8743 · BLOCKED:8750 · BATTLE_WON:8763 · TURN_STARTED:8778 · TURN_ENDED:8781 · BROKE_SHIELDS:8784 · SHIELD_BROKEN:8791 · SHIELD_ADDED:8796 · CARD_DISCARDED:8802 · CARD_PLAYED:8822 · SPELL_CAST:8831

