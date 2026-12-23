---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10437行）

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
- L10432 **export** fn `cancelableSource`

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
- L8183 `useFree`
- L8230 `playFree`
- L8266 `becomeTopCreature`
- L8285 `execMove`
- L8427 `popTop`
- L8450 `faceUpShields`
- L8456 `removeFromShield`
- L8474 `placeOnShield`
- L8497 `putUnder`
- L8525 `deckLookReplaced`
- L8532 `underPlaced`
- L8538 `fireHyperspatialTriggers`
- L8553 `setTapped`
- L8562 `moveTo`
- L8572 `putEvolutionFree`
- L8619 `evolveTask`
- L8623 `putIntoBattle`
- L8645 `lookAtTop`
- L8804 `awakenLink`
- L8848 `equipEvolveLink`
- L8883 `unlink`
- L8905 `removeOwnSeals`
- L8940 `soulRaid`
- L8973 `stacked`
- L8981 `withTargets`
- L9165 `abilityTasks`
- L9181 `fireElementEntered`
- L9191 `doublesLeave`
- L9198 `turnTriggers`
- L9208 `superTriggerLocked`
- L9212 `triggerFrom`
- L9282 `addSimultaneousSubject`
- L9294 `untapCreature`
- L9310 `graveWatchers`
- L9314 `awake`
- L9319 `triggerOthers`
- L9327 `whoMatches`
- L9332 `emit`
- L9723 `random`
- L9729 `shuffle`
- L9744 `topOfDeck`
- L9749 `draw`
- L9811 `deckToGrave`
- L9821 `shieldStays`
- L9825 `moveCard`
- L10132 `deckLockedBy`
- L10137 `checkStateBased`
- L10202 `gameOver`
- L10228 `sendUnderToDeckBottom`
- L10243 `avertLossFromHand`
- L10266 `avertLossDestroySelf`
- L10312 `avertLossDestroyOwn`
- L10358 `avertLossUnder`
- L10374 `avertLoss`
- L10418 `name`
- L10426 `log`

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
draw:3954 · addManaFromDeck:3987 · addShieldFromDeck:3989 · choose:3997 · nextSummonDiscount:4002 · sealSelf:4013 · sealToDeckBottom:4016 · useTopIfNamed:4023 · enterOnCards:4038 · grSideways:4053 · grTopToMana:4060 · drawPerManaCivThenBottom:4067 · drawExtra:4075 · peekTopPlay:4078 · manaThenReveal:4090 · gStrikeUsed:4107 · kingCombine:4110 · gachinkoPlay:4122 · twinSpellsThenEnter:4144 · swapElementMana:4166 · markUsed:4193 · deckTopTo:4198 · revealUntilSameCost:4271 · discardRandom:4293 · discardSwap:4332 · faceDownShieldCards:4358 · topTwoAsShield:4368 · fightEach:4383 · payTopCard:4394 · paidSummon:4425 · searchEvolveOntoSource:4480 · revealTopMulticolor:4500 · kingSpellDone:4507 · destroyDuplicates:4511 · seal:4529 · repeatSummonTriggers:4533 · parityLock:4540 · stackTwo:4550 · linkGods:4572 · lockSpellCost:4596 · gachinkoRepeat:4606 · revealDistinctTypes:4638 · markUsed:4659 · lockSpellCiv:4662 · graveAuraByDestroyedCost:4679 · grTopToBottom:4696 · untapFormerUnder:4708 · underRandomToGrave:4712 · discardUnder:4726 · optional:4792 · opponentMay:4802 · sBack:4806 · ifChosen:4817 · repeat:4822 · chooseDest:4853 · revealTopAll:4873 · revealUntil:4900 · revealPairByDiscard:4963 · returnThisSpell:4973 · soulRelease:4976 · winIfLastUnder:4994 · extraTurnPerTop:5002 · moveUnderMany:5009 · revealTopLure:5045 · markCreature:5073 · swapShieldDeckTop:5077 · splitPiles:5104 · raceTopThree:5128 · tuckUnder:5158 · flipAll:5175 · flipChosenPsychic:5186 · lockCostOfChosen:5201 · hyperPerChosenCost:5212 · equipChosenWeapon:5217 · attachGear:5242 · buzzRenda:5272 · upToTimes:5312 · magibomber:5322 · attachSelfToAttacker:5356 · lookAttachAura:5361 · grPerOtherAura:5397 · moveAura:5406 · grPerExcess:5412 · recastSelf:5417 · kirikoSpells:5430 · jojoMax:5470 · magiFight:5478 · auraFromGrave:5484 · blockedFoeDown:5490 · revealUntilDestroySmaller:5495 · tapManaQuake:5506 · revealFoePickBury:5530 · budgetPutFromManaGrave:5545 · revealAllRacePutOne:5569 · holdInHyperspatial:5594 · returnHeld:5599 · equipFromHyper:5607 · chooseRace:5633 · revealSpellsUnderSelf:5651 · castSpellUnderSelf:5663 · sabakiZ:5681 · tamaseedsBecomeCreatures:5687 · zeronLink:5690 · zeronBirth:5699 · zeroFoePower:5713 · civBury:5716 · buryOrdered:5741 · voidChoice:5756 · voidPut:5792 · crossSelf:5805 · mustAttackDestroy:5807 · underShield:5814 · crossToEvent:5832 · recross:5836 · yobinionFor:5851 · evolveOntoSelf:5862 · launcherE:5889 · lockAllBut:5920 · manual:5938 · extraTurn:5950 · foeTopCost:5957 · addRaceTurn:5966 · ifTopAll:5977 · flipAnyOwn:5983 · chosenOnTop:5994 · skipRestOfTurn:5999 · ownerTopOrBottom:6008 · chooseName:6021 · useOnce:6041 · zoneGate:6046 · dSwitchFlip:6048 · janken:6054 · evolvePerOwn:6077 · drawByIllustrator:6094 · putPerOwnCost:6108 · winGame:6117 · breakShields:6121 · selfAction:6124 · turnStatic:6188 · playFree:6216 · cancelAttack:6233 · flipSelf:6243 · destroyTopCard:6267 · skipBattle:6285 · swapHandMana:6288 · redrawHand:6300 · splitFate:6310 · castSelfTwin:6341 · castOwnTwin:6346 · atNextTurnStart:6365 · atTurnEnd:6366 · useAbilityOf:6370 · godLink:6415 · godUnlink:6430 · swapGraveMana:6448 · shieldForce:6457 · dynamo:6473 · shieldPlus:6484 · handPlay:6526 · revealTopUse:6562 · ninjaChange:6652 · payMana:6672 · nextUseDiscount:6684 · reorderGr:6687 · peekTopVivid:6700 · auraFromMana:6718 · gatherAuras:6732 · moveAuraToOtherGr:6733 · destroyHostAfterBlock:6753 · revealDistinctRaces:6762 · chooseUntap:6782 · countOlUse:6795 · grSummon:6803 · afterAttack:6814 · unlockHyper:6822 · drawWhenDestroyed:6827 · protectBelowChosen:6831 · ownerChoose:6838 · deckSpellDuel:6850 · stealSpells:6879 · noUntapWhileSource:6901 · pickEachCivFromGrave:6906 · revealMatching:6926 · doubleNextEnterTrigger:6949 · borrowAbilities:6952 · bottomThenEvolveSelf:6960 · skipNextUntap:6970 · shuffleElement:6977 · chooseNumber:6990 · numberFromChosen:7000 · lookAtHand:7005 · tapOrUntap:7010 · millFoeUntilCreature:7028 · civPick:7050 · echoFoeHand:7085 · popcorn:7115 · duelistLink:7140 · foeManaZero:7168 · breakAllButChosen:7171 · markLeaveIfAttacked:7177 · bottomAndRevive:7180 · revealPerHit:7197 · holdTappedBySource:7204 · unblockedDynamoBreak:7207 · revealSpellToCast:7211 · foePicksMyHand:7228 · deckSameNameForChosen:7240 · colorlessExtraBreak:7245 · revealPick:7252 · handUnderCreature:7282 · formerAurasToHand:7296 · grPickSummon:7299 · formerUnderToHand:7318 · foeBuryFaceUp:7321 · putDragheartCreature:7340 · announce:7356 · loseGame:7359 · putSelfFromHand:7362 · fight:7365 · fightPair:7374 · gachinko:7411 · flipShieldFace:7439 · destroyAttackTarget:7445 · uncrossAll:7450 · millDestroyCheaper:7454 · crossFormerGears:7463 · askDiscardShield:7470 · swapBlocker:7479 · gearAndHost:7487 · forceBlock:7497 · conditional:7506 · chooseOne:7511 · lookAtTop:7545 · pickAttackTarget:7548 · redirectAttack:7564 · putSelfOnto:7579 · becomeChosen:7592 · lockAttackUpToChosenCost:7601 · enterFromGrave:7608 · castManaTwins:7611 · mekuraidDone:7647 · powerMod:7653 · grantKeyword:7676 · move:7702 · foeTappedToPile:7708 · millUntil:7714 · ownerSacrifice:7724 · bounce:7729 · toHand:7730 · shieldToHand:7731 · graveyardToHand:7732 · toMana:7733 · toGraveyard:7734 · toShield:7735 · toDeckBottom:7736 · toDeckTop:7737 · putIntoBattle:7738 · destroy:7740 · ignoreStayThisTurn:7750 · tap:7753 · untap:7759 · turnFaceDown:7766 · putSelfIntoBattle:7771 · warpSummon:7778 · shuffleDeck:7790 · graveToDeckBottom:7797 · keepOneEachToDeck:7820 · graveyardToDeck:7871 · refreshHandShields:7902 · selfUnder:7933 · underOrShieldPile:7946 · revealTopUseOr:7994 · peekTopUse:8011 · revealTopCard:8046 · playRevealed:8103 · soulRaid:8127 · removeOwnSeals:8129 · equipEvolveLink:8131 · awakenLink:8134 · shieldGamble:8137 · playFromHandFree:8157

### execMove
abyss:8330 · battle:8339 · under:8359 · deckTop:8362 · deckBottom:8374 · shieldTop:8376

### emit
CARD_DRAWN:9338 · CREATURE_SUMMONED:9344 · CREATURE_DESTROYED:9438 · CARD_MOVED:9487 · CREATURE_LEFT:9526 · ATTACK_DECLARED:9538 · CREATURE_TAPPED:9569 · SHIELD_LEFT:9584 · UNDER_LEFT:9599 · CARD_TARGETED:9606 · BLOCKED:9613 · BATTLE_WON:9627 · TURN_STARTED:9643 · TURN_ENDED:9646 · BROKE_SHIELDS:9649 · SHIELD_BROKEN:9657 · SHIELD_ADDED:9662 · CARD_DISCARDED:9669 · CARD_PLAYED:9696 · SPELL_CAST:9706

