---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10414行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L120 **export** interface `ApplyResult`
- L125 **export** fn `applyAction`
- L129 fn `applyOne`
- L144 **export** class `IllegalAction`
- L146 interface `Response`
- L218 **export** fn `describeTrigger`
- L228 **export** interface `PendingEffectItem`
- L240 **export** fn `pendingEffectList`
- L266 fn `civAssignable`
- L283 fn `bindSubjectFilters`
- L317 fn `bindCondition`
- L324 fn `bindEvent`
- L359 fn `bindChosen`
- L368 **export** class `Ctx`
- L10409 **export** fn `cancelableSource`

## メソッド

- L381 `handle`
- L506 `manualMoveByRule`
- L546 `manual`
- L554 `nextPhase`
- L561 `enterPhase`
- L567 `runPhase`
- L716 `turnSwitch`
- L774 `chargeMana`
- L787 `auraAttached`
- L797 `playCard`
- L911 `picksOwnShields`
- L917 `playAlt`
- L937 `payAlt`
- L1027 `battleBonus`
- L1046 `attack`
- L1084 `respond`
- L1107 `run`
- L1143 `insertFront`
- L1147 `flushTriggers`
- L1168 `faceDownUntapped`
- L1172 `offerHandTriggers`
- L1229 `pickManaToUntap`
- L1245 `gateCandidates`
- L1252 `gateReady`
- L1262 `fireZoneGates`
- L1278 `execZoneGate`
- L1321 `addTrigger`
- L1326 `execPickTrigger`
- L1352 `takeResponse`
- L1359 `holdDiscard`
- L1372 `noteUse`
- L1377 `effectTasks`
- L1382 `exec`
- L2973 `hasShieldTrigger`
- L2979 `execShieldTrigger`
- L3039 `spellTriggerGranted`
- L3046 `chosenCount`
- L3053 `conditionalTrigger`
- L3062 `execAttackSwap`
- L3146 `carryAttackCount`
- L3155 `stackFromBattle`
- L3186 `execCommandUnseal`
- L3243 `finalField`
- L3249 `sealsLocked`
- L3258 `sealCard`
- L3277 `afterSealRemoved`
- L3305 `crossGear`
- L3312 `godLinkHeads`
- L3329 `linkGod`
- L3340 `checkForcedAttack`
- L3346 `gearFromUnder`
- L3363 `godHead`
- L3367 `execLeave`
- L3879 `payCandidates`
- L3937 `discardingPlayer`
- L3943 `execEffect`
- L8164 `useFree`
- L8211 `playFree`
- L8247 `becomeTopCreature`
- L8266 `execMove`
- L8408 `popTop`
- L8431 `faceUpShields`
- L8437 `removeFromShield`
- L8455 `placeOnShield`
- L8478 `putUnder`
- L8506 `deckLookReplaced`
- L8513 `underPlaced`
- L8519 `fireHyperspatialTriggers`
- L8534 `setTapped`
- L8543 `moveTo`
- L8553 `putEvolutionFree`
- L8600 `evolveTask`
- L8604 `putIntoBattle`
- L8626 `lookAtTop`
- L8785 `awakenLink`
- L8829 `equipEvolveLink`
- L8864 `unlink`
- L8886 `removeOwnSeals`
- L8921 `soulRaid`
- L8954 `stacked`
- L8962 `withTargets`
- L9142 `abilityTasks`
- L9158 `fireElementEntered`
- L9168 `doublesLeave`
- L9175 `turnTriggers`
- L9185 `superTriggerLocked`
- L9189 `triggerFrom`
- L9259 `addSimultaneousSubject`
- L9271 `untapCreature`
- L9287 `graveWatchers`
- L9291 `awake`
- L9296 `triggerOthers`
- L9304 `whoMatches`
- L9309 `emit`
- L9700 `random`
- L9706 `shuffle`
- L9721 `topOfDeck`
- L9726 `draw`
- L9788 `deckToGrave`
- L9798 `shieldStays`
- L9802 `moveCard`
- L10109 `deckLockedBy`
- L10114 `checkStateBased`
- L10179 `gameOver`
- L10205 `sendUnderToDeckBottom`
- L10220 `avertLossFromHand`
- L10243 `avertLossDestroySelf`
- L10289 `avertLossDestroyOwn`
- L10335 `avertLossUnder`
- L10351 `avertLoss`
- L10395 `name`
- L10403 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:385 · CROSS:387 · HYPERIZE:400 · CANCEL_EFFECT:409 · CONCEDE:419 · MANUAL_MOVE:422 · MANUAL_TAP:433 · MANUAL_DRAW:438 · MANUAL_SHUFFLE:443 · MANUAL_POWER:448 · MANUAL_LOG:453 · NEXT_PHASE:463 · END_TURN:466 · CHARGE_MANA:469 · PLAY_CARD:471 · ATTACK:474 · TAP_ABILITY:476

### runPhase
start:574 · draw:661 · end:671

### exec
phase:1385 · elseMana:1389 · costPick:1399 · turnSwitch:1421 · effect:1425 · denyTriggers:1462 · confirmOptional:1482 · castSpell:1502 · spellToGrave:1620 · enterBattle:1808 · leave:2173 · commandUnseal:2176 · attackSwap:2179 · attackSwapOrder:2182 · pickTrigger:2195 · stepTrigger:2198 · abilityEnd:2223 · kirifudash:2226 · attackEnd:2242 · linkRelease:2285 · hyperize:2303 · blockStep:2324 · attackResolve:2355 · directAttack:2384 · battle:2390 · battleWon:2590 · beforeBreak:2594 · breakShields:2602 · shieldTrigger:2950 · orderShieldTriggers:2953

### execLeave
stay:3510 · foeTopParity:3513 · effects:3531 · flipSource:3534 · foeBreaksShield:3540 · releaseCellToHyper:3544 · tapSource:3557 · tapSelf:3560 · millCheck:3563 · shedUnder:3575 · underToDeckBottom:3590 · gearBack:3600 · awakenSelf:3610 · unflip:3613 · shedTop:3627 · seal:3641 · escape:3650 · selfToMana:3660 · destroySelf:3663 · shieldToGrave:3666 · forbiddenCores:3681 · detachGear:3691 · faceUpShieldDown:3696 · faceUpShieldToGrave:3707 · avertCost:3725 · payCards:3758 · destroyOther:3797

### execEffect
draw:3953 · addManaFromDeck:3986 · addShieldFromDeck:3988 · choose:3996 · nextSummonDiscount:4001 · sealSelf:4012 · sealToDeckBottom:4015 · useTopIfNamed:4022 · enterOnCards:4037 · grSideways:4052 · grTopToMana:4059 · drawPerManaCivThenBottom:4066 · drawExtra:4074 · peekTopPlay:4077 · manaThenReveal:4089 · gStrikeUsed:4106 · kingCombine:4109 · gachinkoPlay:4121 · twinSpellsThenEnter:4143 · swapElementMana:4165 · markUsed:4192 · deckTopTo:4197 · revealUntilSameCost:4270 · discardRandom:4292 · discardSwap:4331 · faceDownShieldCards:4357 · topTwoAsShield:4367 · fightEach:4382 · payTopCard:4393 · paidSummon:4424 · searchEvolveOntoSource:4479 · revealTopMulticolor:4499 · kingSpellDone:4506 · destroyDuplicates:4510 · seal:4528 · repeatSummonTriggers:4532 · parityLock:4539 · stackTwo:4549 · linkGods:4571 · lockSpellCost:4595 · gachinkoRepeat:4605 · revealDistinctTypes:4637 · markUsed:4658 · lockSpellCiv:4661 · graveAuraByDestroyedCost:4678 · grTopToBottom:4695 · untapFormerUnder:4707 · underRandomToGrave:4711 · discardUnder:4725 · optional:4791 · opponentMay:4801 · sBack:4805 · ifChosen:4816 · repeat:4821 · chooseDest:4852 · revealTopAll:4872 · revealUntil:4899 · revealPairByDiscard:4962 · returnThisSpell:4972 · soulRelease:4975 · winIfLastUnder:4993 · extraTurnPerTop:5001 · moveUnderMany:5008 · revealTopLure:5044 · markCreature:5072 · swapShieldDeckTop:5076 · splitPiles:5103 · raceTopThree:5127 · tuckUnder:5157 · flipAll:5174 · flipChosenPsychic:5185 · lockCostOfChosen:5200 · hyperPerChosenCost:5211 · equipChosenWeapon:5216 · attachGear:5241 · buzzRenda:5271 · upToTimes:5311 · magibomber:5321 · attachSelfToAttacker:5355 · lookAttachAura:5360 · grPerOtherAura:5396 · moveAura:5405 · grPerExcess:5411 · recastSelf:5416 · kirikoSpells:5429 · jojoMax:5469 · magiFight:5477 · auraFromGrave:5483 · blockedFoeDown:5489 · revealUntilDestroySmaller:5494 · tapManaQuake:5505 · revealFoePickBury:5529 · budgetPutFromManaGrave:5544 · revealAllRacePutOne:5568 · holdInHyperspatial:5593 · returnHeld:5598 · equipFromHyper:5606 · chooseRace:5632 · revealSpellsUnderSelf:5650 · castSpellUnderSelf:5662 · sabakiZ:5680 · tamaseedsBecomeCreatures:5686 · zeronLink:5689 · zeronBirth:5698 · zeroFoePower:5712 · civBury:5715 · buryOrdered:5740 · voidChoice:5755 · voidPut:5791 · crossSelf:5804 · mustAttackDestroy:5806 · underShield:5813 · crossToEvent:5831 · recross:5835 · yobinionFor:5850 · evolveOntoSelf:5861 · launcherE:5888 · lockAllBut:5913 · manual:5931 · extraTurn:5943 · foeTopCost:5950 · addRaceTurn:5959 · flipAnyOwn:5970 · chosenOnTop:5981 · skipRestOfTurn:5986 · ownerTopOrBottom:5995 · chooseName:6008 · useOnce:6028 · zoneGate:6033 · dSwitchFlip:6035 · janken:6041 · evolvePerOwn:6064 · drawByIllustrator:6081 · putPerOwnCost:6095 · winGame:6104 · breakShields:6108 · selfAction:6111 · turnStatic:6175 · playFree:6203 · cancelAttack:6220 · flipSelf:6230 · destroyTopCard:6254 · skipBattle:6272 · swapHandMana:6275 · redrawHand:6287 · splitFate:6297 · castSelfTwin:6328 · castOwnTwin:6333 · atNextTurnStart:6352 · atTurnEnd:6353 · useAbilityOf:6357 · godLink:6402 · godUnlink:6417 · swapGraveMana:6435 · shieldForce:6444 · dynamo:6460 · shieldPlus:6471 · handPlay:6513 · revealTopUse:6549 · ninjaChange:6639 · payMana:6659 · nextUseDiscount:6671 · reorderGr:6674 · peekTopVivid:6687 · auraFromMana:6705 · gatherAuras:6719 · moveAuraToOtherGr:6720 · destroyHostAfterBlock:6740 · revealDistinctRaces:6749 · chooseUntap:6769 · countOlUse:6782 · grSummon:6790 · afterAttack:6801 · unlockHyper:6809 · drawWhenDestroyed:6814 · protectBelowChosen:6818 · ownerChoose:6825 · deckSpellDuel:6837 · stealSpells:6866 · noUntapWhileSource:6888 · pickEachCivFromGrave:6893 · revealMatching:6913 · doubleNextEnterTrigger:6936 · borrowAbilities:6939 · bottomThenEvolveSelf:6947 · skipNextUntap:6957 · shuffleElement:6964 · chooseNumber:6977 · numberFromChosen:6987 · lookAtHand:6992 · tapOrUntap:6997 · millFoeUntilCreature:7015 · civPick:7037 · echoFoeHand:7072 · popcorn:7102 · duelistLink:7127 · foeManaZero:7155 · breakAllButChosen:7158 · markLeaveIfAttacked:7164 · bottomAndRevive:7167 · revealPerHit:7184 · holdTappedBySource:7191 · unblockedDynamoBreak:7194 · revealSpellToCast:7198 · foePicksMyHand:7215 · deckSameNameForChosen:7227 · colorlessExtraBreak:7232 · revealPick:7239 · handUnderCreature:7268 · formerAurasToHand:7282 · grPickSummon:7285 · formerUnderToHand:7304 · foeBuryFaceUp:7307 · putDragheartCreature:7326 · announce:7342 · loseGame:7345 · putSelfFromHand:7348 · fight:7351 · fightPair:7360 · gachinko:7397 · flipShieldFace:7425 · uncrossAll:7431 · millDestroyCheaper:7435 · crossFormerGears:7444 · askDiscardShield:7451 · swapBlocker:7460 · gearAndHost:7468 · forceBlock:7478 · conditional:7487 · chooseOne:7492 · lookAtTop:7526 · pickAttackTarget:7529 · redirectAttack:7545 · putSelfOnto:7560 · becomeChosen:7573 · lockAttackUpToChosenCost:7582 · enterFromGrave:7589 · castManaTwins:7592 · mekuraidDone:7628 · powerMod:7634 · grantKeyword:7657 · move:7683 · foeTappedToPile:7689 · millUntil:7695 · ownerSacrifice:7705 · bounce:7710 · toHand:7711 · shieldToHand:7712 · graveyardToHand:7713 · toMana:7714 · toGraveyard:7715 · toShield:7716 · toDeckBottom:7717 · toDeckTop:7718 · putIntoBattle:7719 · destroy:7721 · ignoreStayThisTurn:7731 · tap:7734 · untap:7740 · turnFaceDown:7747 · putSelfIntoBattle:7752 · warpSummon:7759 · shuffleDeck:7771 · graveToDeckBottom:7778 · keepOneEachToDeck:7801 · graveyardToDeck:7852 · refreshHandShields:7883 · selfUnder:7914 · underOrShieldPile:7927 · revealTopUseOr:7975 · peekTopUse:7992 · revealTopCard:8027 · playRevealed:8084 · soulRaid:8108 · removeOwnSeals:8110 · equipEvolveLink:8112 · awakenLink:8115 · shieldGamble:8118 · playFromHandFree:8138

### execMove
abyss:8311 · battle:8320 · under:8340 · deckTop:8343 · deckBottom:8355 · shieldTop:8357

### emit
CARD_DRAWN:9315 · CREATURE_SUMMONED:9321 · CREATURE_DESTROYED:9415 · CARD_MOVED:9464 · CREATURE_LEFT:9503 · ATTACK_DECLARED:9515 · CREATURE_TAPPED:9546 · SHIELD_LEFT:9561 · UNDER_LEFT:9576 · CARD_TARGETED:9583 · BLOCKED:9590 · BATTLE_WON:9604 · TURN_STARTED:9620 · TURN_ENDED:9623 · BROKE_SHIELDS:9626 · SHIELD_BROKEN:9634 · SHIELD_ADDED:9639 · CARD_DISCARDED:9646 · CARD_PLAYED:9673 · SPELL_CAST:9683

