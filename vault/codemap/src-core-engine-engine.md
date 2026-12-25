---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（11098行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L122 **export** interface `ApplyResult`
- L127 **export** fn `applyAction`
- L131 fn `applyOne`
- L146 **export** class `IllegalAction`
- L148 interface `Response`
- L221 **export** fn `describeTrigger`
- L231 **export** interface `PendingEffectItem`
- L243 **export** fn `pendingEffectList`
- L269 fn `civAssignable`
- L286 fn `bindSubjectFilters`
- L324 fn `bindCondition`
- L331 fn `bindEvent`
- L367 fn `bindChosen`
- L376 **export** class `Ctx`
- L11093 **export** fn `cancelableSource`

## メソッド

- L389 `handle`
- L517 `manualMoveByRule`
- L557 `manual`
- L565 `nextPhase`
- L572 `enterPhase`
- L578 `runPhase`
- L727 `turnSwitch`
- L787 `chargeMana`
- L800 `auraAttached`
- L810 `playCard`
- L925 `picksOwnShields`
- L931 `playAlt`
- L951 `payAlt`
- L1041 `battleBonus`
- L1060 `attack`
- L1098 `respond`
- L1121 `run`
- L1157 `insertFront`
- L1161 `flushTriggers`
- L1182 `faceDownUntapped`
- L1186 `offerHandTriggers`
- L1243 `pickManaToUntap`
- L1259 `gateCandidates`
- L1266 `gateReady`
- L1276 `fireZoneGates`
- L1292 `execZoneGate`
- L1336 `gachinkoCost`
- L1341 `gachinkoBottom`
- L1347 `addTrigger`
- L1352 `execPickTrigger`
- L1378 `takeResponse`
- L1385 `holdDiscard`
- L1398 `noteUse`
- L1403 `effectTasks`
- L1408 `exec`
- L3185 `hasShieldTrigger`
- L3191 `execShieldTrigger`
- L3251 `spellTriggerGranted`
- L3258 `chosenCount`
- L3265 `conditionalTrigger`
- L3274 `execAttackSwap`
- L3358 `carryAttackCount`
- L3367 `stackFromBattle`
- L3398 `execCommandUnseal`
- L3455 `finalField`
- L3461 `sealsLocked`
- L3470 `sealCard`
- L3489 `afterSealRemoved`
- L3517 `crossGear`
- L3524 `godLinkHeads`
- L3543 `linkGod`
- L3554 `checkForcedAttack`
- L3560 `gearFromUnder`
- L3577 `godHead`
- L3581 `execLeave`
- L4142 `payCandidates`
- L4205 `discardingPlayer`
- L4211 `execEffect`
- L8711 `useFree`
- L8758 `playFree`
- L8794 `becomeTopCreature`
- L8813 `execMove`
- L8955 `popTop`
- L8978 `faceUpShields`
- L8984 `removeFromShield`
- L9003 `selfUntargetable`
- L9010 `placeOnShield`
- L9033 `putUnder`
- L9061 `deckLookReplaced`
- L9068 `underPlaced`
- L9074 `fireHyperspatialTriggers`
- L9089 `setTapped`
- L9098 `moveTo`
- L9108 `putEvolutionFree`
- L9155 `evolveTask`
- L9159 `putIntoBattle`
- L9181 `lookAtTop`
- L9350 `awakenLink`
- L9394 `equipEvolveLink`
- L9430 `splitGodLink`
- L9442 `unlink`
- L9465 `removeOwnSeals`
- L9500 `soulRaid`
- L9533 `stacked`
- L9541 `withTargets`
- L9740 `abilityTasks`
- L9756 `fireElementEntered`
- L9766 `doublesLeave`
- L9773 `turnTriggers`
- L9783 `superTriggerLocked`
- L9787 `triggerFrom`
- L9876 `addSimultaneousSubject`
- L9888 `untapCreature`
- L9904 `graveWatchers`
- L9908 `awake`
- L9913 `triggerOthers`
- L9921 `whoMatches`
- L9926 `emit`
- L10317 `random`
- L10323 `shuffle`
- L10338 `shuffled`
- L10348 `topOfDeck`
- L10353 `draw`
- L10415 `deckToGrave`
- L10425 `shieldStays`
- L10429 `gachinkoWonBy`
- L10436 `tapPay`
- L10444 `moveCard`
- L10788 `deckLockedBy`
- L10793 `checkStateBased`
- L10858 `gameOver`
- L10884 `sendUnderToDeckBottom`
- L10899 `avertLossFromHand`
- L10922 `avertLossDestroySelf`
- L10977 `avertLossDestroyOwn`
- L11023 `avertLossUnder`
- L11039 `avertLoss`
- L11079 `name`
- L11087 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:393 · CROSS:395 · HYPERIZE:408 · CANCEL_EFFECT:417 · CONCEDE:427 · MANUAL_MOVE:430 · MANUAL_TAP:441 · MANUAL_DRAW:446 · MANUAL_SHUFFLE:451 · MANUAL_POWER:456 · MANUAL_LOG:461 · NEXT_PHASE:471 · END_TURN:474 · CHARGE_MANA:477 · PLAY_CARD:479 · ATTACK:482 · TAP_ABILITY:484

### runPhase
start:585 · draw:672 · end:682

### exec
phase:1411 · elseMana:1415 · costPick:1425 · turnSwitch:1447 · effect:1451 · denyTriggers:1488 · confirmOptional:1508 · castSpell:1528 · spellToGrave:1646 · enterBattle:1852 · leave:2248 · commandUnseal:2256 · attackSwap:2259 · attackSwapOrder:2262 · pickTrigger:2275 · stepTrigger:2278 · abilityEnd:2303 · kirifudash:2306 · attackEnd:2322 · linkRelease:2365 · hyperize:2383 · blockStep:2404 · attackResolve:2435 · directAttack:2464 · battle:2470 · battleWon:2719 · beforeBreak:2728 · breakShields:2740 · shieldTrigger:3162 · orderShieldTriggers:3165

### execLeave
stay:3743 · foeTopParity:3746 · discardSelf:3764 · effects:3767 · flipSource:3770 · foeBreaksShield:3776 · releaseCellToHyper:3780 · tapSource:3793 · tapSelf:3796 · underSource:3799 · millCheck:3802 · shedUnder:3814 · underToDeckBottom:3829 · gearBack:3839 · awakenSelf:3849 · unflip:3852 · shedTop:3868 · seal:3882 · escape:3891 · selfToMana:3901 · destroySelf:3904 · shieldToGrave:3907 · forbiddenCores:3922 · detachGear:3932 · faceUpShieldDown:3937 · faceUpShieldToGrave:3948 · avertCost:3966 · payCards:3999 · destroyOther:4039

### execEffect
draw:4221 · addManaFromDeck:4254 · addShieldFromDeck:4256 · choose:4264 · nextSummonDiscount:4269 · sealSelf:4280 · sealToDeckBottom:4283 · useTopIfNamed:4290 · eachChosen:4305 · openPack:4312 · swapShieldsDeck:4343 · castleToHand:4360 · enterOnCards:4375 · grSideways:4390 · grTopToMana:4397 · drawPerManaCivThenBottom:4404 · drawExtra:4412 · peekTopPlay:4415 · manaThenReveal:4427 · gStrikeUsed:4444 · kingCombine:4447 · gachinkoPlay:4463 · twinSpellsThenEnter:4485 · swapElementMana:4507 · markUsed:4534 · deckTopTo:4539 · revealUntilSameCost:4613 · discardRandom:4635 · discardSwap:4680 · faceDownShieldCards:4706 · topTwoAsShield:4716 · fightEach:4731 · offerTrigger:4742 · payTopCard:4745 · paidSummon:4777 · searchEvolveOntoSource:4832 · revealTopMulticolor:4852 · kingSpellDone:4859 · destroyDuplicates:4863 · seal:4881 · repeatSummonTriggers:4885 · parityLock:4892 · stackTwo:4902 · linkGods:4924 · lockSpellCost:4948 · gachinkoRepeat:4958 · revealDistinctTypes:4992 · markUsed:5013 · lockSpellCiv:5016 · graveAuraByDestroyedCost:5033 · grTopToBottom:5050 · untapFormerUnder:5062 · underRandomToGrave:5066 · discardUnder:5080 · optional:5146 · opponentMay:5156 · sBack:5160 · ifChosen:5171 · repeat:5176 · chooseDest:5218 · revealTopAll:5238 · revealUntil:5265 · revealPairByDiscard:5333 · returnThisSpell:5343 · soulRelease:5349 · winIfLastUnder:5368 · extraTurnPerTop:5376 · moveUnderMany:5383 · revealTopLure:5419 · markCreature:5447 · swapShieldDeckTop:5451 · splitPiles:5478 · raceTopThree:5502 · tuckUnder:5532 · flipAll:5549 · flipChosenPsychic:5560 · lockCostOfChosen:5575 · hyperPerChosenCost:5586 · equipChosenWeapon:5591 · attachGear:5616 · buzzRenda:5646 · upToTimes:5686 · magibomber:5696 · attachSelfToAttacker:5730 · lookAttachAura:5735 · grPerOtherAura:5771 · moveAura:5780 · grPerExcess:5787 · recastSelf:5792 · kirikoSpells:5805 · jojoMax:5845 · magiFight:5853 · auraFromGrave:5859 · blockedFoeDown:5865 · revealUntilDestroySmaller:5870 · tapManaQuake:5881 · revealFoePickBury:5905 · budgetPutFromManaGrave:5920 · revealAllRacePutOne:5944 · holdInHyperspatial:5969 · returnHeld:5974 · equipFromHyper:5982 · chooseRace:6008 · revealSpellsUnderSelf:6030 · castSpellUnderSelf:6042 · sabakiZ:6060 · tamaseedsBecomeCreatures:6066 · zeronLink:6069 · zeronBirth:6078 · zeroFoePower:6092 · civBury:6095 · buryOrdered:6120 · voidChoice:6135 · voidPut:6171 · crossSelf:6184 · mustAttackDestroy:6186 · underShield:6193 · crossToEvent:6211 · recross:6215 · yobinionFor:6230 · evolveOntoSelf:6241 · launcherE:6268 · returnBattlers:6299 · stripAllUnder:6305 · shuffleShields:6315 · returnUnderOfChosen:6327 · deckUnderChosen:6337 · thrillingThree:6350 · lockAllBut:6358 · manual:6376 · extraTurn:6388 · foeTopCost:6395 · addCivTurn:6404 · addRaceTurn:6408 · ifTopAll:6419 · flipAnyOwn:6426 · chosenOnTop:6437 · skipRestOfTurn:6442 · ownerTopOrBottom:6451 · chooseName:6464 · useOnce:6484 · zoneGate:6489 · dSwitchFlip:6491 · janken:6497 · evolvePerOwn:6536 · drawByIllustrator:6553 · putPerOwnCost:6567 · winGame:6576 · breakShields:6580 · doubleAttackTriggers:6583 · selfAction:6587 · turnStatic:6651 · unlinkGod:6680 · playFree:6699 · cancelAttack:6718 · flipSelf:6728 · destroyTopCard:6756 · skipBattle:6774 · swapHandMana:6777 · redrawHand:6789 · splitFate:6799 · castSelfTwin:6830 · castOwnTwin:6835 · atNextTurnStart:6854 · atTurnEnd:6855 · useAbilityOf:6859 · godLink:6904 · godUnlink:6919 · swapGraveMana:6930 · shieldForce:6939 · dynamo:6955 · shieldPlus:6966 · handPlay:7008 · revealTopUse:7044 · ninjaChange:7134 · payMana:7154 · nextUseDiscount:7166 · reorderGr:7169 · peekTopVivid:7182 · auraFromMana:7200 · gatherAuras:7214 · moveAuraToOtherGr:7215 · destroyHostAfterBlock:7235 · revealDistinctRaces:7244 · chooseUntap:7264 · countOlUse:7277 · grSummon:7285 · afterAttack:7296 · unlockHyper:7304 · drawWhenDestroyed:7309 · protectBelowChosen:7313 · ownerChoose:7320 · deckSpellDuel:7332 · stealSpells:7361 · noUntapWhileSource:7383 · pickEachCivFromGrave:7388 · revealMatching:7408 · doubleNextEnterTrigger:7433 · borrowAbilities:7436 · bottomThenEvolveSelf:7444 · skipNextUntap:7454 · shuffleElement:7461 · chooseNumber:7474 · numberFromChosen:7484 · lookAtHand:7489 · tapOrUntap:7494 · millFoeUntilCreature:7512 · civPick:7534 · echoFoeHand:7569 · popcorn:7599 · duelistLink:7624 · foeManaZero:7652 · breakAllButChosen:7655 · markLeaveIfAttacked:7661 · openToAttack:7664 · lockPair:7667 · bottomAndRevive:7674 · revealPerHit:7691 · holdTappedBySource:7698 · unblockedDynamoBreak:7701 · revealSpellToCast:7705 · foePicksMyHand:7722 · deckSameNameForChosen:7734 · colorlessExtraBreak:7739 · revealPick:7746 · handUnderCreature:7776 · formerAurasToHand:7790 · grPickSummon:7793 · formerUnderToHand:7812 · foeBuryFaceUp:7816 · putDragheartCreature:7835 · announce:7851 · loseGame:7854 · putSelfFromHand:7857 · fight:7860 · fightPair:7869 · gachinko:7906 · flipShieldFace:7935 · destroyAttackTarget:7941 · uncrossAll:7946 · millDestroyCheaper:7950 · crossFormerGears:7959 · askDiscardShield:7966 · swapBlocker:7975 · gearAndHost:7983 · forceBlock:7993 · conditional:8002 · chooseOne:8007 · lookAtTop:8041 · pickAttackTarget:8044 · redirectAttack:8060 · putSelfOnto:8075 · becomeChosen:8088 · lockAttackUpToChosenCost:8097 · enterFromGrave:8104 · castManaTwins:8107 · mekuraidDone:8143 · powerMod:8149 · grantKeyword:8172 · move:8198 · foeTappedToPile:8204 · millUntil:8210 · ownerSacrifice:8220 · bounce:8225 · toHand:8226 · shieldToHand:8227 · graveyardToHand:8228 · toMana:8229 · toGraveyard:8230 · toShield:8231 · toDeckBottom:8232 · toDeckTop:8233 · putIntoBattle:8234 · battleStrongest:8236 · destroy:8254 · ignoreStayThisTurn:8265 · tap:8268 · untap:8275 · turnFaceDown:8282 · putSelfIntoBattle:8287 · warpSummon:8294 · shuffleDeck:8306 · graveToDeckBottom:8313 · keepOneEachToDeck:8336 · graveyardToDeck:8387 · refreshHandShields:8418 · selfUnder:8449 · underOrShieldPile:8462 · revealTopUseOr:8510 · peekTopUse:8527 · powerPerTop:8562 · revealTopCard:8569 · playRevealed:8631 · soulRaid:8655 · removeOwnSeals:8657 · equipEvolveLink:8659 · awakenLink:8662 · shieldGamble:8665 · playFromHandFree:8685

### execMove
abyss:8858 · battle:8867 · under:8887 · deckTop:8890 · deckBottom:8902 · shieldTop:8904

### emit
CARD_DRAWN:9932 · CREATURE_SUMMONED:9938 · CREATURE_DESTROYED:10032 · CARD_MOVED:10083 · CREATURE_LEFT:10123 · ATTACK_DECLARED:10135 · CREATURE_TAPPED:10166 · SHIELD_LEFT:10181 · UNDER_LEFT:10196 · CARD_TARGETED:10203 · BLOCKED:10210 · BATTLE_WON:10219 · TURN_STARTED:10237 · TURN_ENDED:10240 · BROKE_SHIELDS:10243 · SHIELD_BROKEN:10251 · SHIELD_ADDED:10256 · CARD_DISCARDED:10263 · CARD_PLAYED:10290 · SPELL_CAST:10300

