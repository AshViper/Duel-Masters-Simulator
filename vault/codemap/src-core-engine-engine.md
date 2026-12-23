---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10579行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L121 **export** interface `ApplyResult`
- L126 **export** fn `applyAction`
- L130 fn `applyOne`
- L145 **export** class `IllegalAction`
- L147 interface `Response`
- L219 **export** fn `describeTrigger`
- L229 **export** interface `PendingEffectItem`
- L241 **export** fn `pendingEffectList`
- L267 fn `civAssignable`
- L284 fn `bindSubjectFilters`
- L318 fn `bindCondition`
- L325 fn `bindEvent`
- L361 fn `bindChosen`
- L370 **export** class `Ctx`
- L10574 **export** fn `cancelableSource`

## メソッド

- L383 `handle`
- L508 `manualMoveByRule`
- L548 `manual`
- L556 `nextPhase`
- L563 `enterPhase`
- L569 `runPhase`
- L718 `turnSwitch`
- L776 `chargeMana`
- L789 `auraAttached`
- L799 `playCard`
- L913 `picksOwnShields`
- L919 `playAlt`
- L939 `payAlt`
- L1029 `battleBonus`
- L1048 `attack`
- L1086 `respond`
- L1109 `run`
- L1145 `insertFront`
- L1149 `flushTriggers`
- L1170 `faceDownUntapped`
- L1174 `offerHandTriggers`
- L1231 `pickManaToUntap`
- L1247 `gateCandidates`
- L1254 `gateReady`
- L1264 `fireZoneGates`
- L1280 `execZoneGate`
- L1323 `addTrigger`
- L1328 `execPickTrigger`
- L1354 `takeResponse`
- L1361 `holdDiscard`
- L1374 `noteUse`
- L1379 `effectTasks`
- L1384 `exec`
- L2998 `hasShieldTrigger`
- L3004 `execShieldTrigger`
- L3064 `spellTriggerGranted`
- L3071 `chosenCount`
- L3078 `conditionalTrigger`
- L3087 `execAttackSwap`
- L3171 `carryAttackCount`
- L3180 `stackFromBattle`
- L3211 `execCommandUnseal`
- L3268 `finalField`
- L3274 `sealsLocked`
- L3283 `sealCard`
- L3302 `afterSealRemoved`
- L3330 `crossGear`
- L3337 `godLinkHeads`
- L3354 `linkGod`
- L3365 `checkForcedAttack`
- L3371 `gearFromUnder`
- L3388 `godHead`
- L3392 `execLeave`
- L3904 `payCandidates`
- L3962 `discardingPlayer`
- L3968 `execEffect`
- L8299 `useFree`
- L8346 `playFree`
- L8382 `becomeTopCreature`
- L8401 `execMove`
- L8543 `popTop`
- L8566 `faceUpShields`
- L8572 `removeFromShield`
- L8590 `placeOnShield`
- L8613 `putUnder`
- L8641 `deckLookReplaced`
- L8648 `underPlaced`
- L8654 `fireHyperspatialTriggers`
- L8669 `setTapped`
- L8678 `moveTo`
- L8688 `putEvolutionFree`
- L8735 `evolveTask`
- L8739 `putIntoBattle`
- L8761 `lookAtTop`
- L8929 `awakenLink`
- L8973 `equipEvolveLink`
- L9008 `unlink`
- L9030 `removeOwnSeals`
- L9065 `soulRaid`
- L9098 `stacked`
- L9106 `withTargets`
- L9298 `abilityTasks`
- L9314 `fireElementEntered`
- L9324 `doublesLeave`
- L9331 `turnTriggers`
- L9341 `superTriggerLocked`
- L9345 `triggerFrom`
- L9415 `addSimultaneousSubject`
- L9427 `untapCreature`
- L9443 `graveWatchers`
- L9447 `awake`
- L9452 `triggerOthers`
- L9460 `whoMatches`
- L9465 `emit`
- L9856 `random`
- L9862 `shuffle`
- L9877 `topOfDeck`
- L9882 `draw`
- L9944 `deckToGrave`
- L9954 `shieldStays`
- L9958 `moveCard`
- L10265 `deckLockedBy`
- L10270 `checkStateBased`
- L10335 `gameOver`
- L10361 `sendUnderToDeckBottom`
- L10376 `avertLossFromHand`
- L10399 `avertLossDestroySelf`
- L10454 `avertLossDestroyOwn`
- L10500 `avertLossUnder`
- L10516 `avertLoss`
- L10560 `name`
- L10568 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:387 · CROSS:389 · HYPERIZE:402 · CANCEL_EFFECT:411 · CONCEDE:421 · MANUAL_MOVE:424 · MANUAL_TAP:435 · MANUAL_DRAW:440 · MANUAL_SHUFFLE:445 · MANUAL_POWER:450 · MANUAL_LOG:455 · NEXT_PHASE:465 · END_TURN:468 · CHARGE_MANA:471 · PLAY_CARD:473 · ATTACK:476 · TAP_ABILITY:478

### runPhase
start:576 · draw:663 · end:673

### exec
phase:1387 · elseMana:1391 · costPick:1401 · turnSwitch:1423 · effect:1427 · denyTriggers:1464 · confirmOptional:1484 · castSpell:1504 · spellToGrave:1622 · enterBattle:1814 · leave:2190 · commandUnseal:2193 · attackSwap:2196 · attackSwapOrder:2199 · pickTrigger:2212 · stepTrigger:2215 · abilityEnd:2240 · kirifudash:2243 · attackEnd:2259 · linkRelease:2302 · hyperize:2320 · blockStep:2341 · attackResolve:2372 · directAttack:2401 · battle:2407 · battleWon:2614 · beforeBreak:2618 · breakShields:2626 · shieldTrigger:2975 · orderShieldTriggers:2978

### execLeave
stay:3535 · foeTopParity:3538 · effects:3556 · flipSource:3559 · foeBreaksShield:3565 · releaseCellToHyper:3569 · tapSource:3582 · tapSelf:3585 · millCheck:3588 · shedUnder:3600 · underToDeckBottom:3615 · gearBack:3625 · awakenSelf:3635 · unflip:3638 · shedTop:3652 · seal:3666 · escape:3675 · selfToMana:3685 · destroySelf:3688 · shieldToGrave:3691 · forbiddenCores:3706 · detachGear:3716 · faceUpShieldDown:3721 · faceUpShieldToGrave:3732 · avertCost:3750 · payCards:3783 · destroyOther:3822

### execEffect
draw:3978 · addManaFromDeck:4011 · addShieldFromDeck:4013 · choose:4021 · nextSummonDiscount:4026 · sealSelf:4037 · sealToDeckBottom:4040 · useTopIfNamed:4047 · eachChosen:4062 · openPack:4069 · swapShieldsDeck:4100 · castleToHand:4117 · enterOnCards:4132 · grSideways:4147 · grTopToMana:4154 · drawPerManaCivThenBottom:4161 · drawExtra:4169 · peekTopPlay:4172 · manaThenReveal:4184 · gStrikeUsed:4201 · kingCombine:4204 · gachinkoPlay:4216 · twinSpellsThenEnter:4238 · swapElementMana:4260 · markUsed:4287 · deckTopTo:4292 · revealUntilSameCost:4365 · discardRandom:4387 · discardSwap:4426 · faceDownShieldCards:4452 · topTwoAsShield:4462 · fightEach:4477 · payTopCard:4488 · paidSummon:4519 · searchEvolveOntoSource:4574 · revealTopMulticolor:4594 · kingSpellDone:4601 · destroyDuplicates:4605 · seal:4623 · repeatSummonTriggers:4627 · parityLock:4634 · stackTwo:4644 · linkGods:4666 · lockSpellCost:4690 · gachinkoRepeat:4700 · revealDistinctTypes:4732 · markUsed:4753 · lockSpellCiv:4756 · graveAuraByDestroyedCost:4773 · grTopToBottom:4790 · untapFormerUnder:4802 · underRandomToGrave:4806 · discardUnder:4820 · optional:4886 · opponentMay:4896 · sBack:4900 · ifChosen:4911 · repeat:4916 · chooseDest:4949 · revealTopAll:4969 · revealUntil:4996 · revealPairByDiscard:5059 · returnThisSpell:5069 · soulRelease:5072 · winIfLastUnder:5090 · extraTurnPerTop:5098 · moveUnderMany:5105 · revealTopLure:5141 · markCreature:5169 · swapShieldDeckTop:5173 · splitPiles:5200 · raceTopThree:5224 · tuckUnder:5254 · flipAll:5271 · flipChosenPsychic:5282 · lockCostOfChosen:5297 · hyperPerChosenCost:5308 · equipChosenWeapon:5313 · attachGear:5338 · buzzRenda:5368 · upToTimes:5408 · magibomber:5418 · attachSelfToAttacker:5452 · lookAttachAura:5457 · grPerOtherAura:5493 · moveAura:5502 · grPerExcess:5509 · recastSelf:5514 · kirikoSpells:5527 · jojoMax:5567 · magiFight:5575 · auraFromGrave:5581 · blockedFoeDown:5587 · revealUntilDestroySmaller:5592 · tapManaQuake:5603 · revealFoePickBury:5627 · budgetPutFromManaGrave:5642 · revealAllRacePutOne:5666 · holdInHyperspatial:5691 · returnHeld:5696 · equipFromHyper:5704 · chooseRace:5730 · revealSpellsUnderSelf:5748 · castSpellUnderSelf:5760 · sabakiZ:5778 · tamaseedsBecomeCreatures:5784 · zeronLink:5787 · zeronBirth:5796 · zeroFoePower:5810 · civBury:5813 · buryOrdered:5838 · voidChoice:5853 · voidPut:5889 · crossSelf:5902 · mustAttackDestroy:5904 · underShield:5911 · crossToEvent:5929 · recross:5933 · yobinionFor:5948 · evolveOntoSelf:5959 · launcherE:5986 · lockAllBut:6017 · manual:6035 · extraTurn:6047 · foeTopCost:6054 · addRaceTurn:6063 · ifTopAll:6074 · flipAnyOwn:6081 · chosenOnTop:6092 · skipRestOfTurn:6097 · ownerTopOrBottom:6106 · chooseName:6119 · useOnce:6139 · zoneGate:6144 · dSwitchFlip:6146 · janken:6152 · evolvePerOwn:6191 · drawByIllustrator:6208 · putPerOwnCost:6222 · winGame:6231 · breakShields:6235 · selfAction:6238 · turnStatic:6302 · playFree:6331 · cancelAttack:6348 · flipSelf:6358 · destroyTopCard:6382 · skipBattle:6400 · swapHandMana:6403 · redrawHand:6415 · splitFate:6425 · castSelfTwin:6456 · castOwnTwin:6461 · atNextTurnStart:6480 · atTurnEnd:6481 · useAbilityOf:6485 · godLink:6530 · godUnlink:6545 · swapGraveMana:6563 · shieldForce:6572 · dynamo:6588 · shieldPlus:6599 · handPlay:6641 · revealTopUse:6677 · ninjaChange:6767 · payMana:6787 · nextUseDiscount:6799 · reorderGr:6802 · peekTopVivid:6815 · auraFromMana:6833 · gatherAuras:6847 · moveAuraToOtherGr:6848 · destroyHostAfterBlock:6868 · revealDistinctRaces:6877 · chooseUntap:6897 · countOlUse:6910 · grSummon:6918 · afterAttack:6929 · unlockHyper:6937 · drawWhenDestroyed:6942 · protectBelowChosen:6946 · ownerChoose:6953 · deckSpellDuel:6965 · stealSpells:6994 · noUntapWhileSource:7016 · pickEachCivFromGrave:7021 · revealMatching:7041 · doubleNextEnterTrigger:7064 · borrowAbilities:7067 · bottomThenEvolveSelf:7075 · skipNextUntap:7085 · shuffleElement:7092 · chooseNumber:7105 · numberFromChosen:7115 · lookAtHand:7120 · tapOrUntap:7125 · millFoeUntilCreature:7143 · civPick:7165 · echoFoeHand:7200 · popcorn:7230 · duelistLink:7255 · foeManaZero:7283 · breakAllButChosen:7286 · markLeaveIfAttacked:7292 · bottomAndRevive:7295 · revealPerHit:7312 · holdTappedBySource:7319 · unblockedDynamoBreak:7322 · revealSpellToCast:7326 · foePicksMyHand:7343 · deckSameNameForChosen:7355 · colorlessExtraBreak:7360 · revealPick:7367 · handUnderCreature:7397 · formerAurasToHand:7411 · grPickSummon:7414 · formerUnderToHand:7433 · foeBuryFaceUp:7437 · putDragheartCreature:7456 · announce:7472 · loseGame:7475 · putSelfFromHand:7478 · fight:7481 · fightPair:7490 · gachinko:7527 · flipShieldFace:7555 · destroyAttackTarget:7561 · uncrossAll:7566 · millDestroyCheaper:7570 · crossFormerGears:7579 · askDiscardShield:7586 · swapBlocker:7595 · gearAndHost:7603 · forceBlock:7613 · conditional:7622 · chooseOne:7627 · lookAtTop:7661 · pickAttackTarget:7664 · redirectAttack:7680 · putSelfOnto:7695 · becomeChosen:7708 · lockAttackUpToChosenCost:7717 · enterFromGrave:7724 · castManaTwins:7727 · mekuraidDone:7763 · powerMod:7769 · grantKeyword:7792 · move:7818 · foeTappedToPile:7824 · millUntil:7830 · ownerSacrifice:7840 · bounce:7845 · toHand:7846 · shieldToHand:7847 · graveyardToHand:7848 · toMana:7849 · toGraveyard:7850 · toShield:7851 · toDeckBottom:7852 · toDeckTop:7853 · putIntoBattle:7854 · destroy:7856 · ignoreStayThisTurn:7866 · tap:7869 · untap:7875 · turnFaceDown:7882 · putSelfIntoBattle:7887 · warpSummon:7894 · shuffleDeck:7906 · graveToDeckBottom:7913 · keepOneEachToDeck:7936 · graveyardToDeck:7987 · refreshHandShields:8018 · selfUnder:8049 · underOrShieldPile:8062 · revealTopUseOr:8110 · peekTopUse:8127 · revealTopCard:8162 · playRevealed:8219 · soulRaid:8243 · removeOwnSeals:8245 · equipEvolveLink:8247 · awakenLink:8250 · shieldGamble:8253 · playFromHandFree:8273

### execMove
abyss:8446 · battle:8455 · under:8475 · deckTop:8478 · deckBottom:8490 · shieldTop:8492

### emit
CARD_DRAWN:9471 · CREATURE_SUMMONED:9477 · CREATURE_DESTROYED:9571 · CARD_MOVED:9620 · CREATURE_LEFT:9659 · ATTACK_DECLARED:9671 · CREATURE_TAPPED:9702 · SHIELD_LEFT:9717 · UNDER_LEFT:9732 · CARD_TARGETED:9739 · BLOCKED:9746 · BATTLE_WON:9760 · TURN_STARTED:9776 · TURN_ENDED:9779 · BROKE_SHIELDS:9782 · SHIELD_BROKEN:9790 · SHIELD_ADDED:9795 · CARD_DISCARDED:9802 · CARD_PLAYED:9829 · SPELL_CAST:9839

