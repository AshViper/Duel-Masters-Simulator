---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10423行）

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
- L10418 **export** fn `cancelableSource`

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
- L2974 `hasShieldTrigger`
- L2980 `execShieldTrigger`
- L3040 `spellTriggerGranted`
- L3047 `chosenCount`
- L3054 `conditionalTrigger`
- L3063 `execAttackSwap`
- L3147 `carryAttackCount`
- L3156 `stackFromBattle`
- L3187 `execCommandUnseal`
- L3244 `finalField`
- L3250 `sealsLocked`
- L3259 `sealCard`
- L3278 `afterSealRemoved`
- L3306 `crossGear`
- L3313 `godLinkHeads`
- L3330 `linkGod`
- L3341 `checkForcedAttack`
- L3347 `gearFromUnder`
- L3364 `godHead`
- L3368 `execLeave`
- L3880 `payCandidates`
- L3938 `discardingPlayer`
- L3944 `execEffect`
- L8173 `useFree`
- L8220 `playFree`
- L8256 `becomeTopCreature`
- L8275 `execMove`
- L8417 `popTop`
- L8440 `faceUpShields`
- L8446 `removeFromShield`
- L8464 `placeOnShield`
- L8487 `putUnder`
- L8515 `deckLookReplaced`
- L8522 `underPlaced`
- L8528 `fireHyperspatialTriggers`
- L8543 `setTapped`
- L8552 `moveTo`
- L8562 `putEvolutionFree`
- L8609 `evolveTask`
- L8613 `putIntoBattle`
- L8635 `lookAtTop`
- L8794 `awakenLink`
- L8838 `equipEvolveLink`
- L8873 `unlink`
- L8895 `removeOwnSeals`
- L8930 `soulRaid`
- L8963 `stacked`
- L8971 `withTargets`
- L9151 `abilityTasks`
- L9167 `fireElementEntered`
- L9177 `doublesLeave`
- L9184 `turnTriggers`
- L9194 `superTriggerLocked`
- L9198 `triggerFrom`
- L9268 `addSimultaneousSubject`
- L9280 `untapCreature`
- L9296 `graveWatchers`
- L9300 `awake`
- L9305 `triggerOthers`
- L9313 `whoMatches`
- L9318 `emit`
- L9709 `random`
- L9715 `shuffle`
- L9730 `topOfDeck`
- L9735 `draw`
- L9797 `deckToGrave`
- L9807 `shieldStays`
- L9811 `moveCard`
- L10118 `deckLockedBy`
- L10123 `checkStateBased`
- L10188 `gameOver`
- L10214 `sendUnderToDeckBottom`
- L10229 `avertLossFromHand`
- L10252 `avertLossDestroySelf`
- L10298 `avertLossDestroyOwn`
- L10344 `avertLossUnder`
- L10360 `avertLoss`
- L10404 `name`
- L10412 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:385 · CROSS:387 · HYPERIZE:400 · CANCEL_EFFECT:409 · CONCEDE:419 · MANUAL_MOVE:422 · MANUAL_TAP:433 · MANUAL_DRAW:438 · MANUAL_SHUFFLE:443 · MANUAL_POWER:448 · MANUAL_LOG:453 · NEXT_PHASE:463 · END_TURN:466 · CHARGE_MANA:469 · PLAY_CARD:471 · ATTACK:474 · TAP_ABILITY:476

### runPhase
start:574 · draw:661 · end:671

### exec
phase:1385 · elseMana:1389 · costPick:1399 · turnSwitch:1421 · effect:1425 · denyTriggers:1462 · confirmOptional:1482 · castSpell:1502 · spellToGrave:1620 · enterBattle:1808 · leave:2173 · commandUnseal:2176 · attackSwap:2179 · attackSwapOrder:2182 · pickTrigger:2195 · stepTrigger:2198 · abilityEnd:2223 · kirifudash:2226 · attackEnd:2242 · linkRelease:2285 · hyperize:2303 · blockStep:2324 · attackResolve:2355 · directAttack:2384 · battle:2390 · battleWon:2590 · beforeBreak:2594 · breakShields:2602 · shieldTrigger:2951 · orderShieldTriggers:2954

### execLeave
stay:3511 · foeTopParity:3514 · effects:3532 · flipSource:3535 · foeBreaksShield:3541 · releaseCellToHyper:3545 · tapSource:3558 · tapSelf:3561 · millCheck:3564 · shedUnder:3576 · underToDeckBottom:3591 · gearBack:3601 · awakenSelf:3611 · unflip:3614 · shedTop:3628 · seal:3642 · escape:3651 · selfToMana:3661 · destroySelf:3664 · shieldToGrave:3667 · forbiddenCores:3682 · detachGear:3692 · faceUpShieldDown:3697 · faceUpShieldToGrave:3708 · avertCost:3726 · payCards:3759 · destroyOther:3798

### execEffect
draw:3954 · addManaFromDeck:3987 · addShieldFromDeck:3989 · choose:3997 · nextSummonDiscount:4002 · sealSelf:4013 · sealToDeckBottom:4016 · useTopIfNamed:4023 · enterOnCards:4038 · grSideways:4053 · grTopToMana:4060 · drawPerManaCivThenBottom:4067 · drawExtra:4075 · peekTopPlay:4078 · manaThenReveal:4090 · gStrikeUsed:4107 · kingCombine:4110 · gachinkoPlay:4122 · twinSpellsThenEnter:4144 · swapElementMana:4166 · markUsed:4193 · deckTopTo:4198 · revealUntilSameCost:4271 · discardRandom:4293 · discardSwap:4332 · faceDownShieldCards:4358 · topTwoAsShield:4368 · fightEach:4383 · payTopCard:4394 · paidSummon:4425 · searchEvolveOntoSource:4480 · revealTopMulticolor:4500 · kingSpellDone:4507 · destroyDuplicates:4511 · seal:4529 · repeatSummonTriggers:4533 · parityLock:4540 · stackTwo:4550 · linkGods:4572 · lockSpellCost:4596 · gachinkoRepeat:4606 · revealDistinctTypes:4638 · markUsed:4659 · lockSpellCiv:4662 · graveAuraByDestroyedCost:4679 · grTopToBottom:4696 · untapFormerUnder:4708 · underRandomToGrave:4712 · discardUnder:4726 · optional:4792 · opponentMay:4802 · sBack:4806 · ifChosen:4817 · repeat:4822 · chooseDest:4853 · revealTopAll:4873 · revealUntil:4900 · revealPairByDiscard:4963 · returnThisSpell:4973 · soulRelease:4976 · winIfLastUnder:4994 · extraTurnPerTop:5002 · moveUnderMany:5009 · revealTopLure:5045 · markCreature:5073 · swapShieldDeckTop:5077 · splitPiles:5104 · raceTopThree:5128 · tuckUnder:5158 · flipAll:5175 · flipChosenPsychic:5186 · lockCostOfChosen:5201 · hyperPerChosenCost:5212 · equipChosenWeapon:5217 · attachGear:5242 · buzzRenda:5272 · upToTimes:5312 · magibomber:5322 · attachSelfToAttacker:5356 · lookAttachAura:5361 · grPerOtherAura:5397 · moveAura:5406 · grPerExcess:5412 · recastSelf:5417 · kirikoSpells:5430 · jojoMax:5470 · magiFight:5478 · auraFromGrave:5484 · blockedFoeDown:5490 · revealUntilDestroySmaller:5495 · tapManaQuake:5506 · revealFoePickBury:5530 · budgetPutFromManaGrave:5545 · revealAllRacePutOne:5569 · holdInHyperspatial:5594 · returnHeld:5599 · equipFromHyper:5607 · chooseRace:5633 · revealSpellsUnderSelf:5651 · castSpellUnderSelf:5663 · sabakiZ:5681 · tamaseedsBecomeCreatures:5687 · zeronLink:5690 · zeronBirth:5699 · zeroFoePower:5713 · civBury:5716 · buryOrdered:5741 · voidChoice:5756 · voidPut:5792 · crossSelf:5805 · mustAttackDestroy:5807 · underShield:5814 · crossToEvent:5832 · recross:5836 · yobinionFor:5851 · evolveOntoSelf:5862 · launcherE:5889 · lockAllBut:5914 · manual:5932 · extraTurn:5944 · foeTopCost:5951 · addRaceTurn:5960 · ifTopAll:5971 · flipAnyOwn:5978 · chosenOnTop:5989 · skipRestOfTurn:5994 · ownerTopOrBottom:6003 · chooseName:6016 · useOnce:6036 · zoneGate:6041 · dSwitchFlip:6043 · janken:6049 · evolvePerOwn:6072 · drawByIllustrator:6089 · putPerOwnCost:6103 · winGame:6112 · breakShields:6116 · selfAction:6119 · turnStatic:6183 · playFree:6211 · cancelAttack:6228 · flipSelf:6238 · destroyTopCard:6262 · skipBattle:6280 · swapHandMana:6283 · redrawHand:6295 · splitFate:6305 · castSelfTwin:6336 · castOwnTwin:6341 · atNextTurnStart:6360 · atTurnEnd:6361 · useAbilityOf:6365 · godLink:6410 · godUnlink:6425 · swapGraveMana:6443 · shieldForce:6452 · dynamo:6468 · shieldPlus:6479 · handPlay:6521 · revealTopUse:6557 · ninjaChange:6647 · payMana:6667 · nextUseDiscount:6679 · reorderGr:6682 · peekTopVivid:6695 · auraFromMana:6713 · gatherAuras:6727 · moveAuraToOtherGr:6728 · destroyHostAfterBlock:6748 · revealDistinctRaces:6757 · chooseUntap:6777 · countOlUse:6790 · grSummon:6798 · afterAttack:6809 · unlockHyper:6817 · drawWhenDestroyed:6822 · protectBelowChosen:6826 · ownerChoose:6833 · deckSpellDuel:6845 · stealSpells:6874 · noUntapWhileSource:6896 · pickEachCivFromGrave:6901 · revealMatching:6921 · doubleNextEnterTrigger:6944 · borrowAbilities:6947 · bottomThenEvolveSelf:6955 · skipNextUntap:6965 · shuffleElement:6972 · chooseNumber:6985 · numberFromChosen:6995 · lookAtHand:7000 · tapOrUntap:7005 · millFoeUntilCreature:7023 · civPick:7045 · echoFoeHand:7080 · popcorn:7110 · duelistLink:7135 · foeManaZero:7163 · breakAllButChosen:7166 · markLeaveIfAttacked:7172 · bottomAndRevive:7175 · revealPerHit:7192 · holdTappedBySource:7199 · unblockedDynamoBreak:7202 · revealSpellToCast:7206 · foePicksMyHand:7223 · deckSameNameForChosen:7235 · colorlessExtraBreak:7240 · revealPick:7247 · handUnderCreature:7277 · formerAurasToHand:7291 · grPickSummon:7294 · formerUnderToHand:7313 · foeBuryFaceUp:7316 · putDragheartCreature:7335 · announce:7351 · loseGame:7354 · putSelfFromHand:7357 · fight:7360 · fightPair:7369 · gachinko:7406 · flipShieldFace:7434 · uncrossAll:7440 · millDestroyCheaper:7444 · crossFormerGears:7453 · askDiscardShield:7460 · swapBlocker:7469 · gearAndHost:7477 · forceBlock:7487 · conditional:7496 · chooseOne:7501 · lookAtTop:7535 · pickAttackTarget:7538 · redirectAttack:7554 · putSelfOnto:7569 · becomeChosen:7582 · lockAttackUpToChosenCost:7591 · enterFromGrave:7598 · castManaTwins:7601 · mekuraidDone:7637 · powerMod:7643 · grantKeyword:7666 · move:7692 · foeTappedToPile:7698 · millUntil:7704 · ownerSacrifice:7714 · bounce:7719 · toHand:7720 · shieldToHand:7721 · graveyardToHand:7722 · toMana:7723 · toGraveyard:7724 · toShield:7725 · toDeckBottom:7726 · toDeckTop:7727 · putIntoBattle:7728 · destroy:7730 · ignoreStayThisTurn:7740 · tap:7743 · untap:7749 · turnFaceDown:7756 · putSelfIntoBattle:7761 · warpSummon:7768 · shuffleDeck:7780 · graveToDeckBottom:7787 · keepOneEachToDeck:7810 · graveyardToDeck:7861 · refreshHandShields:7892 · selfUnder:7923 · underOrShieldPile:7936 · revealTopUseOr:7984 · peekTopUse:8001 · revealTopCard:8036 · playRevealed:8093 · soulRaid:8117 · removeOwnSeals:8119 · equipEvolveLink:8121 · awakenLink:8124 · shieldGamble:8127 · playFromHandFree:8147

### execMove
abyss:8320 · battle:8329 · under:8349 · deckTop:8352 · deckBottom:8364 · shieldTop:8366

### emit
CARD_DRAWN:9324 · CREATURE_SUMMONED:9330 · CREATURE_DESTROYED:9424 · CARD_MOVED:9473 · CREATURE_LEFT:9512 · ATTACK_DECLARED:9524 · CREATURE_TAPPED:9555 · SHIELD_LEFT:9570 · UNDER_LEFT:9585 · CARD_TARGETED:9592 · BLOCKED:9599 · BATTLE_WON:9613 · TURN_STARTED:9629 · TURN_ENDED:9632 · BROKE_SHIELDS:9635 · SHIELD_BROKEN:9643 · SHIELD_ADDED:9648 · CARD_DISCARDED:9655 · CARD_PLAYED:9682 · SPELL_CAST:9692

