---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10583行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L121 **export** interface `ApplyResult`
- L126 **export** fn `applyAction`
- L130 fn `applyOne`
- L145 **export** class `IllegalAction`
- L147 interface `Response`
- L220 **export** fn `describeTrigger`
- L230 **export** interface `PendingEffectItem`
- L242 **export** fn `pendingEffectList`
- L268 fn `civAssignable`
- L285 fn `bindSubjectFilters`
- L319 fn `bindCondition`
- L326 fn `bindEvent`
- L362 fn `bindChosen`
- L371 **export** class `Ctx`
- L10578 **export** fn `cancelableSource`

## メソッド

- L384 `handle`
- L509 `manualMoveByRule`
- L549 `manual`
- L557 `nextPhase`
- L564 `enterPhase`
- L570 `runPhase`
- L719 `turnSwitch`
- L777 `chargeMana`
- L790 `auraAttached`
- L800 `playCard`
- L914 `picksOwnShields`
- L920 `playAlt`
- L940 `payAlt`
- L1030 `battleBonus`
- L1049 `attack`
- L1087 `respond`
- L1110 `run`
- L1146 `insertFront`
- L1150 `flushTriggers`
- L1171 `faceDownUntapped`
- L1175 `offerHandTriggers`
- L1232 `pickManaToUntap`
- L1248 `gateCandidates`
- L1255 `gateReady`
- L1265 `fireZoneGates`
- L1281 `execZoneGate`
- L1324 `addTrigger`
- L1329 `execPickTrigger`
- L1355 `takeResponse`
- L1362 `holdDiscard`
- L1375 `noteUse`
- L1380 `effectTasks`
- L1385 `exec`
- L2999 `hasShieldTrigger`
- L3005 `execShieldTrigger`
- L3065 `spellTriggerGranted`
- L3072 `chosenCount`
- L3079 `conditionalTrigger`
- L3088 `execAttackSwap`
- L3172 `carryAttackCount`
- L3181 `stackFromBattle`
- L3212 `execCommandUnseal`
- L3269 `finalField`
- L3275 `sealsLocked`
- L3284 `sealCard`
- L3303 `afterSealRemoved`
- L3331 `crossGear`
- L3338 `godLinkHeads`
- L3355 `linkGod`
- L3366 `checkForcedAttack`
- L3372 `gearFromUnder`
- L3389 `godHead`
- L3393 `execLeave`
- L3908 `payCandidates`
- L3966 `discardingPlayer`
- L3972 `execEffect`
- L8303 `useFree`
- L8350 `playFree`
- L8386 `becomeTopCreature`
- L8405 `execMove`
- L8547 `popTop`
- L8570 `faceUpShields`
- L8576 `removeFromShield`
- L8594 `placeOnShield`
- L8617 `putUnder`
- L8645 `deckLookReplaced`
- L8652 `underPlaced`
- L8658 `fireHyperspatialTriggers`
- L8673 `setTapped`
- L8682 `moveTo`
- L8692 `putEvolutionFree`
- L8739 `evolveTask`
- L8743 `putIntoBattle`
- L8765 `lookAtTop`
- L8933 `awakenLink`
- L8977 `equipEvolveLink`
- L9012 `unlink`
- L9034 `removeOwnSeals`
- L9069 `soulRaid`
- L9102 `stacked`
- L9110 `withTargets`
- L9302 `abilityTasks`
- L9318 `fireElementEntered`
- L9328 `doublesLeave`
- L9335 `turnTriggers`
- L9345 `superTriggerLocked`
- L9349 `triggerFrom`
- L9419 `addSimultaneousSubject`
- L9431 `untapCreature`
- L9447 `graveWatchers`
- L9451 `awake`
- L9456 `triggerOthers`
- L9464 `whoMatches`
- L9469 `emit`
- L9860 `random`
- L9866 `shuffle`
- L9881 `topOfDeck`
- L9886 `draw`
- L9948 `deckToGrave`
- L9958 `shieldStays`
- L9962 `moveCard`
- L10269 `deckLockedBy`
- L10274 `checkStateBased`
- L10339 `gameOver`
- L10365 `sendUnderToDeckBottom`
- L10380 `avertLossFromHand`
- L10403 `avertLossDestroySelf`
- L10458 `avertLossDestroyOwn`
- L10504 `avertLossUnder`
- L10520 `avertLoss`
- L10564 `name`
- L10572 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:388 · CROSS:390 · HYPERIZE:403 · CANCEL_EFFECT:412 · CONCEDE:422 · MANUAL_MOVE:425 · MANUAL_TAP:436 · MANUAL_DRAW:441 · MANUAL_SHUFFLE:446 · MANUAL_POWER:451 · MANUAL_LOG:456 · NEXT_PHASE:466 · END_TURN:469 · CHARGE_MANA:472 · PLAY_CARD:474 · ATTACK:477 · TAP_ABILITY:479

### runPhase
start:577 · draw:664 · end:674

### exec
phase:1388 · elseMana:1392 · costPick:1402 · turnSwitch:1424 · effect:1428 · denyTriggers:1465 · confirmOptional:1485 · castSpell:1505 · spellToGrave:1623 · enterBattle:1815 · leave:2191 · commandUnseal:2194 · attackSwap:2197 · attackSwapOrder:2200 · pickTrigger:2213 · stepTrigger:2216 · abilityEnd:2241 · kirifudash:2244 · attackEnd:2260 · linkRelease:2303 · hyperize:2321 · blockStep:2342 · attackResolve:2373 · directAttack:2402 · battle:2408 · battleWon:2615 · beforeBreak:2619 · breakShields:2627 · shieldTrigger:2976 · orderShieldTriggers:2979

### execLeave
stay:3536 · foeTopParity:3539 · effects:3557 · flipSource:3560 · foeBreaksShield:3566 · releaseCellToHyper:3570 · tapSource:3583 · tapSelf:3586 · underSource:3589 · millCheck:3592 · shedUnder:3604 · underToDeckBottom:3619 · gearBack:3629 · awakenSelf:3639 · unflip:3642 · shedTop:3656 · seal:3670 · escape:3679 · selfToMana:3689 · destroySelf:3692 · shieldToGrave:3695 · forbiddenCores:3710 · detachGear:3720 · faceUpShieldDown:3725 · faceUpShieldToGrave:3736 · avertCost:3754 · payCards:3787 · destroyOther:3826

### execEffect
draw:3982 · addManaFromDeck:4015 · addShieldFromDeck:4017 · choose:4025 · nextSummonDiscount:4030 · sealSelf:4041 · sealToDeckBottom:4044 · useTopIfNamed:4051 · eachChosen:4066 · openPack:4073 · swapShieldsDeck:4104 · castleToHand:4121 · enterOnCards:4136 · grSideways:4151 · grTopToMana:4158 · drawPerManaCivThenBottom:4165 · drawExtra:4173 · peekTopPlay:4176 · manaThenReveal:4188 · gStrikeUsed:4205 · kingCombine:4208 · gachinkoPlay:4220 · twinSpellsThenEnter:4242 · swapElementMana:4264 · markUsed:4291 · deckTopTo:4296 · revealUntilSameCost:4369 · discardRandom:4391 · discardSwap:4430 · faceDownShieldCards:4456 · topTwoAsShield:4466 · fightEach:4481 · payTopCard:4492 · paidSummon:4523 · searchEvolveOntoSource:4578 · revealTopMulticolor:4598 · kingSpellDone:4605 · destroyDuplicates:4609 · seal:4627 · repeatSummonTriggers:4631 · parityLock:4638 · stackTwo:4648 · linkGods:4670 · lockSpellCost:4694 · gachinkoRepeat:4704 · revealDistinctTypes:4736 · markUsed:4757 · lockSpellCiv:4760 · graveAuraByDestroyedCost:4777 · grTopToBottom:4794 · untapFormerUnder:4806 · underRandomToGrave:4810 · discardUnder:4824 · optional:4890 · opponentMay:4900 · sBack:4904 · ifChosen:4915 · repeat:4920 · chooseDest:4953 · revealTopAll:4973 · revealUntil:5000 · revealPairByDiscard:5063 · returnThisSpell:5073 · soulRelease:5076 · winIfLastUnder:5094 · extraTurnPerTop:5102 · moveUnderMany:5109 · revealTopLure:5145 · markCreature:5173 · swapShieldDeckTop:5177 · splitPiles:5204 · raceTopThree:5228 · tuckUnder:5258 · flipAll:5275 · flipChosenPsychic:5286 · lockCostOfChosen:5301 · hyperPerChosenCost:5312 · equipChosenWeapon:5317 · attachGear:5342 · buzzRenda:5372 · upToTimes:5412 · magibomber:5422 · attachSelfToAttacker:5456 · lookAttachAura:5461 · grPerOtherAura:5497 · moveAura:5506 · grPerExcess:5513 · recastSelf:5518 · kirikoSpells:5531 · jojoMax:5571 · magiFight:5579 · auraFromGrave:5585 · blockedFoeDown:5591 · revealUntilDestroySmaller:5596 · tapManaQuake:5607 · revealFoePickBury:5631 · budgetPutFromManaGrave:5646 · revealAllRacePutOne:5670 · holdInHyperspatial:5695 · returnHeld:5700 · equipFromHyper:5708 · chooseRace:5734 · revealSpellsUnderSelf:5752 · castSpellUnderSelf:5764 · sabakiZ:5782 · tamaseedsBecomeCreatures:5788 · zeronLink:5791 · zeronBirth:5800 · zeroFoePower:5814 · civBury:5817 · buryOrdered:5842 · voidChoice:5857 · voidPut:5893 · crossSelf:5906 · mustAttackDestroy:5908 · underShield:5915 · crossToEvent:5933 · recross:5937 · yobinionFor:5952 · evolveOntoSelf:5963 · launcherE:5990 · lockAllBut:6021 · manual:6039 · extraTurn:6051 · foeTopCost:6058 · addRaceTurn:6067 · ifTopAll:6078 · flipAnyOwn:6085 · chosenOnTop:6096 · skipRestOfTurn:6101 · ownerTopOrBottom:6110 · chooseName:6123 · useOnce:6143 · zoneGate:6148 · dSwitchFlip:6150 · janken:6156 · evolvePerOwn:6195 · drawByIllustrator:6212 · putPerOwnCost:6226 · winGame:6235 · breakShields:6239 · selfAction:6242 · turnStatic:6306 · playFree:6335 · cancelAttack:6352 · flipSelf:6362 · destroyTopCard:6386 · skipBattle:6404 · swapHandMana:6407 · redrawHand:6419 · splitFate:6429 · castSelfTwin:6460 · castOwnTwin:6465 · atNextTurnStart:6484 · atTurnEnd:6485 · useAbilityOf:6489 · godLink:6534 · godUnlink:6549 · swapGraveMana:6567 · shieldForce:6576 · dynamo:6592 · shieldPlus:6603 · handPlay:6645 · revealTopUse:6681 · ninjaChange:6771 · payMana:6791 · nextUseDiscount:6803 · reorderGr:6806 · peekTopVivid:6819 · auraFromMana:6837 · gatherAuras:6851 · moveAuraToOtherGr:6852 · destroyHostAfterBlock:6872 · revealDistinctRaces:6881 · chooseUntap:6901 · countOlUse:6914 · grSummon:6922 · afterAttack:6933 · unlockHyper:6941 · drawWhenDestroyed:6946 · protectBelowChosen:6950 · ownerChoose:6957 · deckSpellDuel:6969 · stealSpells:6998 · noUntapWhileSource:7020 · pickEachCivFromGrave:7025 · revealMatching:7045 · doubleNextEnterTrigger:7068 · borrowAbilities:7071 · bottomThenEvolveSelf:7079 · skipNextUntap:7089 · shuffleElement:7096 · chooseNumber:7109 · numberFromChosen:7119 · lookAtHand:7124 · tapOrUntap:7129 · millFoeUntilCreature:7147 · civPick:7169 · echoFoeHand:7204 · popcorn:7234 · duelistLink:7259 · foeManaZero:7287 · breakAllButChosen:7290 · markLeaveIfAttacked:7296 · bottomAndRevive:7299 · revealPerHit:7316 · holdTappedBySource:7323 · unblockedDynamoBreak:7326 · revealSpellToCast:7330 · foePicksMyHand:7347 · deckSameNameForChosen:7359 · colorlessExtraBreak:7364 · revealPick:7371 · handUnderCreature:7401 · formerAurasToHand:7415 · grPickSummon:7418 · formerUnderToHand:7437 · foeBuryFaceUp:7441 · putDragheartCreature:7460 · announce:7476 · loseGame:7479 · putSelfFromHand:7482 · fight:7485 · fightPair:7494 · gachinko:7531 · flipShieldFace:7559 · destroyAttackTarget:7565 · uncrossAll:7570 · millDestroyCheaper:7574 · crossFormerGears:7583 · askDiscardShield:7590 · swapBlocker:7599 · gearAndHost:7607 · forceBlock:7617 · conditional:7626 · chooseOne:7631 · lookAtTop:7665 · pickAttackTarget:7668 · redirectAttack:7684 · putSelfOnto:7699 · becomeChosen:7712 · lockAttackUpToChosenCost:7721 · enterFromGrave:7728 · castManaTwins:7731 · mekuraidDone:7767 · powerMod:7773 · grantKeyword:7796 · move:7822 · foeTappedToPile:7828 · millUntil:7834 · ownerSacrifice:7844 · bounce:7849 · toHand:7850 · shieldToHand:7851 · graveyardToHand:7852 · toMana:7853 · toGraveyard:7854 · toShield:7855 · toDeckBottom:7856 · toDeckTop:7857 · putIntoBattle:7858 · destroy:7860 · ignoreStayThisTurn:7870 · tap:7873 · untap:7879 · turnFaceDown:7886 · putSelfIntoBattle:7891 · warpSummon:7898 · shuffleDeck:7910 · graveToDeckBottom:7917 · keepOneEachToDeck:7940 · graveyardToDeck:7991 · refreshHandShields:8022 · selfUnder:8053 · underOrShieldPile:8066 · revealTopUseOr:8114 · peekTopUse:8131 · revealTopCard:8166 · playRevealed:8223 · soulRaid:8247 · removeOwnSeals:8249 · equipEvolveLink:8251 · awakenLink:8254 · shieldGamble:8257 · playFromHandFree:8277

### execMove
abyss:8450 · battle:8459 · under:8479 · deckTop:8482 · deckBottom:8494 · shieldTop:8496

### emit
CARD_DRAWN:9475 · CREATURE_SUMMONED:9481 · CREATURE_DESTROYED:9575 · CARD_MOVED:9624 · CREATURE_LEFT:9663 · ATTACK_DECLARED:9675 · CREATURE_TAPPED:9706 · SHIELD_LEFT:9721 · UNDER_LEFT:9736 · CARD_TARGETED:9743 · BLOCKED:9750 · BATTLE_WON:9764 · TURN_STARTED:9780 · TURN_ENDED:9783 · BROKE_SHIELDS:9786 · SHIELD_BROKEN:9794 · SHIELD_ADDED:9799 · CARD_DISCARDED:9806 · CARD_PLAYED:9833 · SPELL_CAST:9843

