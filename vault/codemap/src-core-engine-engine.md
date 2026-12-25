---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（11982行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L123 **export** interface `ApplyResult`
- L128 **export** fn `applyAction`
- L132 fn `applyOne`
- L147 **export** class `IllegalAction`
- L149 interface `Response`
- L223 **export** fn `describeTrigger`
- L233 **export** interface `PendingEffectItem`
- L245 **export** fn `pendingEffectList`
- L271 fn `civAssignable`
- L288 fn `bindSubjectFilters`
- L326 fn `bindCondition`
- L333 fn `bindEvent`
- L370 fn `bindChosen`
- L379 **export** class `Ctx`
- L11977 **export** fn `cancelableSource`

## メソッド

- L392 `handle`
- L522 `manualMoveByRule`
- L562 `manual`
- L570 `nextPhase`
- L577 `enterPhase`
- L583 `runPhase`
- L732 `turnSwitch`
- L799 `chargeMana`
- L812 `auraAttached`
- L822 `playCard`
- L937 `picksOwnShields`
- L943 `playAlt`
- L963 `payAlt`
- L1053 `battleBonus`
- L1072 `attack`
- L1110 `respond`
- L1133 `run`
- L1169 `insertFront`
- L1173 `flushTriggers`
- L1194 `faceDownUntapped`
- L1198 `offerHandTriggers`
- L1255 `pickManaToUntap`
- L1271 `gateCandidates`
- L1278 `gateReady`
- L1288 `fireZoneGates`
- L1304 `execZoneGate`
- L1348 `gachinkoCost`
- L1353 `gachinkoBottom`
- L1359 `addTrigger`
- L1364 `execPickTrigger`
- L1390 `takeResponse`
- L1397 `holdDiscard`
- L1410 `noteUse`
- L1415 `effectTasks`
- L1420 `exec`
- L3252 `hasShieldTrigger`
- L3258 `execShieldTrigger`
- L3318 `spellTriggerGranted`
- L3324 `shieldPlusUsed`
- L3329 `castlePlaced`
- L3334 `chosenCount`
- L3341 `conditionalTrigger`
- L3350 `execAttackSwap`
- L3434 `carryAttackCount`
- L3443 `stackFromBattle`
- L3474 `execCommandUnseal`
- L3531 `finalField`
- L3537 `sealsLocked`
- L3546 `sealCard`
- L3565 `afterSealRemoved`
- L3593 `crossGear`
- L3606 `godLinkHeads`
- L3625 `linkGod`
- L3636 `checkForcedAttack`
- L3642 `gearFromUnder`
- L3659 `godHead`
- L3663 `execLeave`
- L4246 `payCandidates`
- L4309 `discardingPlayer`
- L4315 `execEffect`
- L9525 `useFree`
- L9572 `playFree`
- L9608 `becomeTopCreature`
- L9627 `execMove`
- L9769 `popTop`
- L9792 `faceUpShields`
- L9798 `removeFromShield`
- L9817 `selfUntargetable`
- L9824 `placeOnShield`
- L9847 `putUnder`
- L9875 `deckLookReplaced`
- L9882 `underPlaced`
- L9888 `fireHyperspatialTriggers`
- L9903 `setTapped`
- L9912 `moveTo`
- L9922 `putEvolutionFree`
- L9969 `evolveTask`
- L9973 `putIntoBattle`
- L9995 `lookAtTop`
- L10164 `awakenLink`
- L10208 `equipEvolveLink`
- L10244 `splitGodLink`
- L10256 `unlink`
- L10279 `removeOwnSeals`
- L10314 `soulRaid`
- L10347 `stacked`
- L10355 `withTargets`
- L10554 `abilityTasks`
- L10570 `fireElementEntered`
- L10580 `doublesLeave`
- L10587 `turnTriggers`
- L10597 `superTriggerLocked`
- L10604 `triggerFrom`
- L10717 `addSimultaneousSubject`
- L10729 `untapCreature`
- L10749 `graveWatchers`
- L10753 `awake`
- L10758 `triggerOthers`
- L10766 `whoMatches`
- L10771 `emit`
- L11171 `random`
- L11177 `shuffle`
- L11192 `shuffled`
- L11202 `topOfDeck`
- L11207 `draw`
- L11269 `deckToGrave`
- L11279 `shieldStays`
- L11283 `gachinkoWonBy`
- L11290 `tapPay`
- L11298 `moveCard`
- L11660 `deckLockedBy`
- L11665 `checkStateBased`
- L11730 `gameOver`
- L11758 `sendUnderToDeckBottom`
- L11773 `avertLossFromHand`
- L11796 `avertLossDestroySelf`
- L11859 `avertLossDestroyOwn`
- L11907 `avertLossUnder`
- L11923 `avertLoss`
- L11963 `name`
- L11971 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:396 · CROSS:398 · HYPERIZE:411 · CANCEL_EFFECT:420 · CONCEDE:430 · MANUAL_MOVE:433 · MANUAL_TAP:444 · MANUAL_DRAW:449 · MANUAL_SHUFFLE:454 · MANUAL_POWER:459 · MANUAL_LOG:464 · NEXT_PHASE:474 · END_TURN:477 · CHARGE_MANA:480 · PLAY_CARD:482 · ATTACK:485 · TAP_ABILITY:487

### runPhase
start:590 · draw:677 · end:687

### exec
phase:1423 · elseMana:1427 · costPick:1437 · turnSwitch:1459 · effect:1463 · denyTriggers:1500 · confirmOptional:1520 · castSpell:1540 · spellToGrave:1658 · enterBattle:1865 · leave:2261 · commandUnseal:2269 · attackSwap:2272 · attackSwapOrder:2275 · pickTrigger:2288 · stepTrigger:2291 · abilityEnd:2316 · kirifudash:2319 · attackEnd:2335 · linkRelease:2380 · hyperize:2398 · blockStep:2419 · attackResolve:2450 · directAttack:2479 · battle:2485 · battleWon:2752 · beforeBreak:2761 · breakShields:2773 · shieldTrigger:3229 · orderShieldTriggers:3232

### execLeave
stay:3825 · foeTopParity:3828 · discardSelf:3846 · effects:3849 · flipSource:3852 · foeBreaksShield:3858 · releaseCellToHyper:3862 · tapSource:3875 · tapSelf:3878 · underSource:3881 · millCheck:3884 · shedUnder:3896 · underToDeckBottom:3911 · gearBack:3921 · awakenSelf:3931 · unflip:3934 · shedTop:3950 · seal:3964 · escape:3973 · selfToMana:3983 · destroySelf:3986 · shieldToGrave:3989 · forbiddenCores:4004 · detachGear:4014 · faceUpShieldDown:4019 · faceUpShieldToGrave:4030 · avertCost:4048 · payCards:4081 · destroyOther:4143

### execEffect
draw:4325 · addManaFromDeck:4358 · addShieldFromDeck:4360 · choose:4368 · nextSummonDiscount:4373 · sealSelf:4384 · sealToDeckBottom:4387 · useTopIfNamed:4394 · eachChosen:4409 · openPack:4416 · swapShieldsDeck:4447 · castleToHand:4464 · enterOnCards:4479 · grSideways:4494 · grTopToMana:4501 · drawPerManaCivThenBottom:4508 · drawExtra:4516 · peekTopPlay:4519 · manaThenReveal:4531 · gStrikeUsed:4548 · kingCombine:4552 · gachinkoPlay:4568 · twinSpellsThenEnter:4590 · swapElementMana:4612 · markUsed:4639 · deckTopTo:4644 · revealUntilSameCost:4718 · discardRandom:4740 · discardSwap:4785 · faceDownShieldCards:4811 · topTwoAsShield:4821 · fightEach:4836 · offerTrigger:4847 · payTopCard:4850 · paidSummon:4882 · searchEvolveOntoSource:4937 · revealTopMulticolor:4957 · kingSpellDone:4964 · destroyDuplicates:4968 · seal:4986 · repeatSummonTriggers:4990 · parityLock:4997 · stackTwo:5007 · linkGods:5029 · lockSpellCost:5053 · gachinkoRepeat:5063 · revealDistinctTypes:5097 · markUsed:5118 · lockSpellCiv:5121 · graveAuraByDestroyedCost:5138 · grTopToBottom:5155 · untapFormerUnder:5167 · underRandomToGrave:5171 · discardUnder:5185 · optional:5253 · opponentMay:5263 · sBack:5267 · ifChosen:5278 · repeat:5283 · chooseDest:5327 · revealTopAll:5347 · revealUntil:5374 · revealPairByDiscard:5442 · returnThisSpell:5452 · soulRelease:5458 · winIfLastUnder:5477 · extraTurnPerTop:5485 · moveUnderMany:5492 · revealTopLure:5528 · markCreature:5556 · swapShieldDeckTop:5560 · splitPiles:5587 · raceTopThree:5611 · tuckUnder:5641 · flipAll:5658 · flipChosenPsychic:5669 · lockCostOfChosen:5684 · hyperPerChosenCost:5695 · equipChosenWeapon:5700 · attachGear:5725 · buzzRenda:5755 · upToTimes:5795 · magibomber:5805 · attachSelfToAttacker:5839 · lookAttachAura:5844 · grPerOtherAura:5880 · moveAura:5889 · grPerExcess:5896 · recastSelf:5901 · kirikoSpells:5914 · jojoMax:5954 · magiFight:5962 · setFoePower:5969 · downByChosenCards:5973 · downByHostAuras:5978 · breakAllButOne:5984 · destroyBelowEvent:5998 · showOneFoeChooses:6006 · sameCostBottom:6027 · jokersSlot:6040 · randomHandSwap:6072 · jankenStreak:6090 · extraBreakPerChosen:6102 · attackToll:6108 · repeatSpell:6125 · auraFromGraveToHost:6132 · eventUnderNeo:6146 · castSameNameFromDeck:6158 · spellRevealDuel:6172 · stripExLifeBattle:6185 · returnLeftThisTurn:6203 · forceUntap:6216 · crossFromMana:6219 · underNeoSelf:6224 · returnSelfOnWin:6237 · bottomIfNamed:6242 · summonFromTopThenDie:6258 · gearPerDragon:6280 · peekShieldPair:6304 · topThenSelfOnIt:6331 · evolveEventFromGrave:6344 · eachPickManaFaceDown:6361 · lockNameIfMulti:6377 · handBottomPerChosen:6383 · drawAllButBottom:6388 · auraFromGrave:6393 · blockedFoeDown:6399 · revealUntilDestroySmaller:6404 · tapManaQuake:6415 · revealFoePickBury:6439 · budgetPutFromManaGrave:6454 · revealAllRacePutOne:6478 · holdInHyperspatial:6503 · returnHeld:6508 · equipFromHyper:6516 · chooseRace:6542 · revealSpellsUnderSelf:6564 · castSpellUnderSelf:6576 · sabakiZ:6594 · tamaseedsBecomeCreatures:6600 · zeronLink:6603 · zeronBirth:6612 · zeroFoePower:6626 · civBury:6629 · buryOrdered:6654 · voidChoice:6669 · voidPut:6705 · crossSelf:6718 · mustAttackDestroy:6720 · underShield:6727 · crossToEvent:6746 · recross:6750 · yobinionFor:6765 · evolveOntoSelf:6776 · launcherE:6803 · returnBattlers:6834 · stripAllUnder:6840 · shuffleShields:6850 · returnUnderOfChosen:6862 · deckUnderChosen:6872 · thrillingThree:6885 · lockAllBut:6893 · manual:6911 · extraTurn:6923 · foeTopCost:6930 · addCivTurn:6939 · addRaceTurn:6943 · ifTopAll:6954 · flipAnyOwn:6961 · chosenOnTop:6972 · skipRestOfTurn:6977 · ownerTopOrBottom:6986 · chooseName:6999 · useOnce:7019 · zoneGate:7024 · dSwitchFlip:7026 · janken:7032 · evolvePerOwn:7071 · drawByIllustrator:7088 · putPerOwnCost:7102 · winGame:7111 · breakShields:7115 · doubleAttackTriggers:7118 · selfAction:7122 · turnStatic:7186 · unlinkGod:7215 · playFree:7234 · creaturesOntoShields:7253 · searchShowKeepOne:7280 · spergia:7305 · orderDeckTop:7319 · drawPerShieldTaken:7335 · paySuzaku:7340 · discardToCounter:7359 · foeMayCastThis:7373 · castEventSpell:7396 · foeShieldPerBuried:7407 · auraFollow:7420 · useShieldFaceUps:7432 · mayFaceUpDeckTop:7465 · cancelAttack:7479 · flipSelf:7489 · destroyTopCard:7517 · skipBattle:7535 · swapHandMana:7538 · redrawHand:7550 · splitFate:7560 · castSelfTwin:7591 · castOwnTwin:7596 · atNextTurnStart:7615 · atTurnEnd:7616 · useAbilityOf:7620 · godLink:7665 · godUnlink:7680 · swapGraveMana:7691 · shieldForce:7700 · dynamo:7716 · shieldStack:7727 · shieldPlus:7745 · handPlay:7789 · revealTopUse:7825 · ninjaChange:7915 · payMana:7935 · nextUseDiscount:7947 · reorderGr:7950 · peekTopVivid:7963 · auraFromMana:7981 · gatherAuras:7995 · moveAuraToOtherGr:7996 · destroyHostAfterBlock:8016 · revealDistinctRaces:8025 · chooseUntap:8045 · countOlUse:8058 · grSummon:8066 · afterAttack:8077 · unlockHyper:8085 · drawWhenDestroyed:8090 · protectBelowChosen:8094 · ownerChoose:8101 · deckSpellDuel:8113 · stealSpells:8142 · noUntapWhileSource:8164 · pickEachCivFromGrave:8169 · revealMatching:8189 · doubleNextEnterTrigger:8214 · borrowAbilities:8217 · bottomThenEvolveSelf:8225 · skipNextUntap:8235 · shuffleElement:8242 · chooseNumber:8255 · numberFromChosen:8265 · lookAtHand:8270 · tapOrUntap:8275 · millFoeUntilCreature:8293 · civPick:8315 · echoFoeHand:8350 · popcorn:8380 · duelistLink:8405 · foeManaZero:8433 · breakAllButChosen:8436 · markLeaveIfAttacked:8442 · openToAttack:8445 · lockPair:8448 · bottomAndRevive:8455 · revealPerHit:8472 · holdTappedBySource:8479 · unblockedDynamoBreak:8482 · revealSpellToCast:8486 · foePicksMyHand:8503 · revealUntilPair:8515 · shuffleInAndDraw:8531 · deckSameNameForChosen:8548 · colorlessExtraBreak:8553 · revealPick:8560 · handUnderCreature:8590 · formerAurasToHand:8604 · grPickSummon:8607 · formerUnderToHand:8626 · foeBuryFaceUp:8630 · putDragheartCreature:8649 · announce:8665 · loseGame:8668 · putSelfFromHand:8671 · fight:8674 · fightPair:8683 · gachinko:8720 · flipShieldFace:8749 · destroyAttackTarget:8755 · uncrossAll:8760 · millDestroyCheaper:8764 · crossFormerGears:8773 · askDiscardShield:8780 · swapBlocker:8789 · gearAndHost:8797 · forceBlock:8807 · conditional:8816 · chooseOne:8821 · lookAtTop:8855 · pickAttackTarget:8858 · redirectAttack:8874 · putSelfOnto:8889 · becomeChosen:8902 · lockAttackUpToChosenCost:8911 · enterFromGrave:8918 · castManaTwins:8921 · mekuraidDone:8957 · powerMod:8963 · grantKeyword:8986 · move:9012 · foeTappedToPile:9018 · millUntil:9024 · ownerSacrifice:9034 · bounce:9039 · toHand:9040 · shieldToHand:9041 · graveyardToHand:9042 · toMana:9043 · toGraveyard:9044 · toShield:9045 · toDeckBottom:9046 · toDeckTop:9047 · putIntoBattle:9048 · battleStrongest:9050 · destroy:9068 · ignoreStayThisTurn:9079 · tap:9082 · untap:9089 · turnFaceDown:9096 · putSelfIntoBattle:9101 · warpSummon:9108 · shuffleDeck:9120 · graveToDeckBottom:9127 · keepOneEachToDeck:9150 · graveyardToDeck:9201 · refreshHandShields:9232 · selfUnder:9263 · underOrShieldPile:9276 · revealTopUseOr:9324 · peekTopUse:9341 · powerPerTop:9376 · revealTopCard:9383 · playRevealed:9445 · soulRaid:9469 · removeOwnSeals:9471 · equipEvolveLink:9473 · awakenLink:9476 · shieldGamble:9479 · playFromHandFree:9499

### execMove
abyss:9672 · battle:9681 · under:9701 · deckTop:9704 · deckBottom:9716 · shieldTop:9718

### emit
CARD_DRAWN:10777 · CREATURE_SUMMONED:10783 · CREATURE_DESTROYED:10879 · CARD_MOVED:10931 · CREATURE_LEFT:10971 · ATTACK_DECLARED:10983 · CREATURE_TAPPED:11015 · SHIELD_LEFT:11030 · UNDER_LEFT:11045 · CARD_TARGETED:11052 · BLOCKED:11059 · BATTLE_WON:11069 · TURN_STARTED:11089 · TURN_ENDED:11092 · BROKE_SHIELDS:11095 · SHIELD_BROKEN:11103 · SHIELD_ADDED:11108 · CARD_DISCARDED:11115 · CARD_PLAYED:11143 · SPELL_CAST:11153

