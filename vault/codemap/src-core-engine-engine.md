---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/engine.ts（10940行）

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
- L320 fn `bindCondition`
- L327 fn `bindEvent`
- L363 fn `bindChosen`
- L372 **export** class `Ctx`
- L10935 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L783 `chargeMana`
- L796 `auraAttached`
- L806 `playCard`
- L921 `picksOwnShields`
- L927 `playAlt`
- L947 `payAlt`
- L1037 `battleBonus`
- L1056 `attack`
- L1094 `respond`
- L1117 `run`
- L1153 `insertFront`
- L1157 `flushTriggers`
- L1178 `faceDownUntapped`
- L1182 `offerHandTriggers`
- L1239 `pickManaToUntap`
- L1255 `gateCandidates`
- L1262 `gateReady`
- L1272 `fireZoneGates`
- L1288 `execZoneGate`
- L1331 `addTrigger`
- L1336 `execPickTrigger`
- L1362 `takeResponse`
- L1369 `holdDiscard`
- L1382 `noteUse`
- L1387 `effectTasks`
- L1392 `exec`
- L3158 `hasShieldTrigger`
- L3164 `execShieldTrigger`
- L3224 `spellTriggerGranted`
- L3231 `chosenCount`
- L3238 `conditionalTrigger`
- L3247 `execAttackSwap`
- L3331 `carryAttackCount`
- L3340 `stackFromBattle`
- L3371 `execCommandUnseal`
- L3428 `finalField`
- L3434 `sealsLocked`
- L3443 `sealCard`
- L3462 `afterSealRemoved`
- L3490 `crossGear`
- L3497 `godLinkHeads`
- L3516 `linkGod`
- L3527 `checkForcedAttack`
- L3533 `gearFromUnder`
- L3550 `godHead`
- L3554 `execLeave`
- L4079 `payCandidates`
- L4141 `discardingPlayer`
- L4147 `execEffect`
- L8609 `useFree`
- L8656 `playFree`
- L8692 `becomeTopCreature`
- L8711 `execMove`
- L8853 `popTop`
- L8876 `faceUpShields`
- L8882 `removeFromShield`
- L8900 `placeOnShield`
- L8923 `putUnder`
- L8951 `deckLookReplaced`
- L8958 `underPlaced`
- L8964 `fireHyperspatialTriggers`
- L8979 `setTapped`
- L8988 `moveTo`
- L8998 `putEvolutionFree`
- L9045 `evolveTask`
- L9049 `putIntoBattle`
- L9071 `lookAtTop`
- L9240 `awakenLink`
- L9284 `equipEvolveLink`
- L9320 `splitGodLink`
- L9332 `unlink`
- L9354 `removeOwnSeals`
- L9389 `soulRaid`
- L9422 `stacked`
- L9430 `withTargets`
- L9628 `abilityTasks`
- L9644 `fireElementEntered`
- L9654 `doublesLeave`
- L9661 `turnTriggers`
- L9671 `superTriggerLocked`
- L9675 `triggerFrom`
- L9746 `addSimultaneousSubject`
- L9758 `untapCreature`
- L9774 `graveWatchers`
- L9778 `awake`
- L9783 `triggerOthers`
- L9791 `whoMatches`
- L9796 `emit`
- L10186 `random`
- L10192 `shuffle`
- L10207 `topOfDeck`
- L10212 `draw`
- L10274 `deckToGrave`
- L10284 `shieldStays`
- L10288 `gachinkoWonBy`
- L10295 `tapPay`
- L10303 `moveCard`
- L10626 `deckLockedBy`
- L10631 `checkStateBased`
- L10696 `gameOver`
- L10722 `sendUnderToDeckBottom`
- L10737 `avertLossFromHand`
- L10760 `avertLossDestroySelf`
- L10815 `avertLossDestroyOwn`
- L10861 `avertLossUnder`
- L10877 `avertLoss`
- L10921 `name`
- L10929 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1395 · elseMana:1399 · costPick:1409 · turnSwitch:1431 · effect:1435 · denyTriggers:1472 · confirmOptional:1492 · castSpell:1512 · spellToGrave:1630 · enterBattle:1836 · leave:2229 · commandUnseal:2237 · attackSwap:2240 · attackSwapOrder:2243 · pickTrigger:2256 · stepTrigger:2259 · abilityEnd:2284 · kirifudash:2287 · attackEnd:2303 · linkRelease:2346 · hyperize:2364 · blockStep:2385 · attackResolve:2416 · directAttack:2445 · battle:2451 · battleWon:2697 · beforeBreak:2701 · breakShields:2713 · shieldTrigger:3135 · orderShieldTriggers:3138

### execLeave
stay:3698 · foeTopParity:3701 · discardSelf:3719 · effects:3722 · flipSource:3725 · foeBreaksShield:3731 · releaseCellToHyper:3735 · tapSource:3748 · tapSelf:3751 · underSource:3754 · millCheck:3757 · shedUnder:3769 · underToDeckBottom:3784 · gearBack:3794 · awakenSelf:3804 · unflip:3807 · shedTop:3821 · seal:3835 · escape:3844 · selfToMana:3854 · destroySelf:3857 · shieldToGrave:3860 · forbiddenCores:3875 · detachGear:3885 · faceUpShieldDown:3890 · faceUpShieldToGrave:3901 · avertCost:3919 · payCards:3952 · destroyOther:3991

### execEffect
draw:4157 · addManaFromDeck:4190 · addShieldFromDeck:4192 · choose:4200 · nextSummonDiscount:4205 · sealSelf:4216 · sealToDeckBottom:4219 · useTopIfNamed:4226 · eachChosen:4241 · openPack:4248 · swapShieldsDeck:4279 · castleToHand:4296 · enterOnCards:4311 · grSideways:4326 · grTopToMana:4333 · drawPerManaCivThenBottom:4340 · drawExtra:4348 · peekTopPlay:4351 · manaThenReveal:4363 · gStrikeUsed:4380 · kingCombine:4383 · gachinkoPlay:4395 · twinSpellsThenEnter:4417 · swapElementMana:4439 · markUsed:4466 · deckTopTo:4471 · revealUntilSameCost:4545 · discardRandom:4567 · discardSwap:4611 · faceDownShieldCards:4637 · topTwoAsShield:4647 · fightEach:4662 · offerTrigger:4673 · payTopCard:4676 · paidSummon:4708 · searchEvolveOntoSource:4763 · revealTopMulticolor:4783 · kingSpellDone:4790 · destroyDuplicates:4794 · seal:4812 · repeatSummonTriggers:4816 · parityLock:4823 · stackTwo:4833 · linkGods:4855 · lockSpellCost:4879 · gachinkoRepeat:4889 · revealDistinctTypes:4923 · markUsed:4944 · lockSpellCiv:4947 · graveAuraByDestroyedCost:4964 · grTopToBottom:4981 · untapFormerUnder:4993 · underRandomToGrave:4997 · discardUnder:5011 · optional:5077 · opponentMay:5087 · sBack:5091 · ifChosen:5102 · repeat:5107 · chooseDest:5147 · revealTopAll:5167 · revealUntil:5194 · revealPairByDiscard:5258 · returnThisSpell:5268 · soulRelease:5274 · winIfLastUnder:5292 · extraTurnPerTop:5300 · moveUnderMany:5307 · revealTopLure:5343 · markCreature:5371 · swapShieldDeckTop:5375 · splitPiles:5402 · raceTopThree:5426 · tuckUnder:5456 · flipAll:5473 · flipChosenPsychic:5484 · lockCostOfChosen:5499 · hyperPerChosenCost:5510 · equipChosenWeapon:5515 · attachGear:5540 · buzzRenda:5570 · upToTimes:5610 · magibomber:5620 · attachSelfToAttacker:5654 · lookAttachAura:5659 · grPerOtherAura:5695 · moveAura:5704 · grPerExcess:5711 · recastSelf:5716 · kirikoSpells:5729 · jojoMax:5769 · magiFight:5777 · auraFromGrave:5783 · blockedFoeDown:5789 · revealUntilDestroySmaller:5794 · tapManaQuake:5805 · revealFoePickBury:5829 · budgetPutFromManaGrave:5844 · revealAllRacePutOne:5868 · holdInHyperspatial:5893 · returnHeld:5898 · equipFromHyper:5906 · chooseRace:5932 · revealSpellsUnderSelf:5954 · castSpellUnderSelf:5966 · sabakiZ:5984 · tamaseedsBecomeCreatures:5990 · zeronLink:5993 · zeronBirth:6002 · zeroFoePower:6016 · civBury:6019 · buryOrdered:6044 · voidChoice:6059 · voidPut:6095 · crossSelf:6108 · mustAttackDestroy:6110 · underShield:6117 · crossToEvent:6135 · recross:6139 · yobinionFor:6154 · evolveOntoSelf:6165 · launcherE:6192 · returnBattlers:6223 · stripAllUnder:6229 · shuffleShields:6239 · returnUnderOfChosen:6251 · deckUnderChosen:6261 · thrillingThree:6274 · lockAllBut:6282 · manual:6300 · extraTurn:6312 · foeTopCost:6319 · addCivTurn:6328 · addRaceTurn:6332 · ifTopAll:6343 · flipAnyOwn:6350 · chosenOnTop:6361 · skipRestOfTurn:6366 · ownerTopOrBottom:6375 · chooseName:6388 · useOnce:6408 · zoneGate:6413 · dSwitchFlip:6415 · janken:6421 · evolvePerOwn:6460 · drawByIllustrator:6477 · putPerOwnCost:6491 · winGame:6500 · breakShields:6504 · selfAction:6507 · turnStatic:6571 · unlinkGod:6600 · playFree:6619 · cancelAttack:6638 · flipSelf:6648 · destroyTopCard:6672 · skipBattle:6690 · swapHandMana:6693 · redrawHand:6705 · splitFate:6715 · castSelfTwin:6746 · castOwnTwin:6751 · atNextTurnStart:6770 · atTurnEnd:6771 · useAbilityOf:6775 · godLink:6820 · godUnlink:6835 · swapGraveMana:6846 · shieldForce:6855 · dynamo:6871 · shieldPlus:6882 · handPlay:6924 · revealTopUse:6960 · ninjaChange:7050 · payMana:7070 · nextUseDiscount:7082 · reorderGr:7085 · peekTopVivid:7098 · auraFromMana:7116 · gatherAuras:7130 · moveAuraToOtherGr:7131 · destroyHostAfterBlock:7151 · revealDistinctRaces:7160 · chooseUntap:7180 · countOlUse:7193 · grSummon:7201 · afterAttack:7212 · unlockHyper:7220 · drawWhenDestroyed:7225 · protectBelowChosen:7229 · ownerChoose:7236 · deckSpellDuel:7248 · stealSpells:7277 · noUntapWhileSource:7299 · pickEachCivFromGrave:7304 · revealMatching:7324 · doubleNextEnterTrigger:7349 · borrowAbilities:7352 · bottomThenEvolveSelf:7360 · skipNextUntap:7370 · shuffleElement:7377 · chooseNumber:7390 · numberFromChosen:7400 · lookAtHand:7405 · tapOrUntap:7410 · millFoeUntilCreature:7428 · civPick:7450 · echoFoeHand:7485 · popcorn:7515 · duelistLink:7540 · foeManaZero:7568 · breakAllButChosen:7571 · markLeaveIfAttacked:7577 · openToAttack:7580 · lockPair:7583 · bottomAndRevive:7590 · revealPerHit:7607 · holdTappedBySource:7614 · unblockedDynamoBreak:7617 · revealSpellToCast:7621 · foePicksMyHand:7638 · deckSameNameForChosen:7650 · colorlessExtraBreak:7655 · revealPick:7662 · handUnderCreature:7692 · formerAurasToHand:7706 · grPickSummon:7709 · formerUnderToHand:7728 · foeBuryFaceUp:7732 · putDragheartCreature:7751 · announce:7767 · loseGame:7770 · putSelfFromHand:7773 · fight:7776 · fightPair:7785 · gachinko:7822 · flipShieldFace:7851 · destroyAttackTarget:7857 · uncrossAll:7862 · millDestroyCheaper:7866 · crossFormerGears:7875 · askDiscardShield:7882 · swapBlocker:7891 · gearAndHost:7899 · forceBlock:7909 · conditional:7918 · chooseOne:7923 · lookAtTop:7957 · pickAttackTarget:7960 · redirectAttack:7976 · putSelfOnto:7991 · becomeChosen:8004 · lockAttackUpToChosenCost:8013 · enterFromGrave:8020 · castManaTwins:8023 · mekuraidDone:8059 · powerMod:8065 · grantKeyword:8088 · move:8114 · foeTappedToPile:8120 · millUntil:8126 · ownerSacrifice:8136 · bounce:8141 · toHand:8142 · shieldToHand:8143 · graveyardToHand:8144 · toMana:8145 · toGraveyard:8146 · toShield:8147 · toDeckBottom:8148 · toDeckTop:8149 · putIntoBattle:8150 · destroy:8152 · ignoreStayThisTurn:8163 · tap:8166 · untap:8173 · turnFaceDown:8180 · putSelfIntoBattle:8185 · warpSummon:8192 · shuffleDeck:8204 · graveToDeckBottom:8211 · keepOneEachToDeck:8234 · graveyardToDeck:8285 · refreshHandShields:8316 · selfUnder:8347 · underOrShieldPile:8360 · revealTopUseOr:8408 · peekTopUse:8425 · powerPerTop:8460 · revealTopCard:8467 · playRevealed:8529 · soulRaid:8553 · removeOwnSeals:8555 · equipEvolveLink:8557 · awakenLink:8560 · shieldGamble:8563 · playFromHandFree:8583

### execMove
abyss:8756 · battle:8765 · under:8785 · deckTop:8788 · deckBottom:8800 · shieldTop:8802

### emit
CARD_DRAWN:9802 · CREATURE_SUMMONED:9808 · CREATURE_DESTROYED:9902 · CARD_MOVED:9953 · CREATURE_LEFT:9993 · ATTACK_DECLARED:10005 · CREATURE_TAPPED:10036 · SHIELD_LEFT:10051 · UNDER_LEFT:10066 · CARD_TARGETED:10073 · BLOCKED:10080 · BATTLE_WON:10089 · TURN_STARTED:10106 · TURN_ENDED:10109 · BROKE_SHIELDS:10112 · SHIELD_BROKEN:10120 · SHIELD_ADDED:10125 · CARD_DISCARDED:10132 · CARD_PLAYED:10159 · SPELL_CAST:10169

