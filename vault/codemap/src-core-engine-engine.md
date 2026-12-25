---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（12021行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L124 **export** interface `ApplyResult`
- L129 **export** fn `applyAction`
- L133 fn `applyOne`
- L148 **export** class `IllegalAction`
- L150 interface `Response`
- L224 **export** fn `describeTrigger`
- L234 **export** interface `PendingEffectItem`
- L246 **export** fn `pendingEffectList`
- L272 fn `civAssignable`
- L289 fn `bindSubjectFilters`
- L327 fn `bindCondition`
- L334 fn `bindEvent`
- L371 fn `bindChosen`
- L380 **export** class `Ctx`
- L12016 **export** fn `cancelableSource`

## メソッド

- L393 `handle`
- L523 `manualMoveByRule`
- L563 `manual`
- L571 `nextPhase`
- L578 `enterPhase`
- L584 `runPhase`
- L733 `turnSwitch`
- L800 `chargeMana`
- L813 `auraAttached`
- L823 `playCard`
- L938 `picksOwnShields`
- L944 `playAlt`
- L964 `payAlt`
- L1054 `battleBonus`
- L1075 `attack`
- L1113 `respond`
- L1136 `run`
- L1172 `insertFront`
- L1176 `flushTriggers`
- L1197 `faceDownUntapped`
- L1201 `offerHandTriggers`
- L1258 `pickManaToUntap`
- L1274 `gateCandidates`
- L1281 `gateReady`
- L1291 `fireZoneGates`
- L1307 `execZoneGate`
- L1351 `gachinkoCost`
- L1356 `gachinkoBottom`
- L1362 `addTrigger`
- L1367 `execPickTrigger`
- L1393 `takeResponse`
- L1400 `holdDiscard`
- L1413 `noteUse`
- L1418 `effectTasks`
- L1423 `exec`
- L3259 `hasShieldTrigger`
- L3265 `execShieldTrigger`
- L3325 `spellTriggerGranted`
- L3331 `shieldPlusUsed`
- L3336 `castlePlaced`
- L3341 `chosenCount`
- L3348 `conditionalTrigger`
- L3357 `execAttackSwap`
- L3441 `carryAttackCount`
- L3450 `stackFromBattle`
- L3481 `execCommandUnseal`
- L3538 `finalField`
- L3544 `sealsLocked`
- L3553 `sealCard`
- L3572 `afterSealRemoved`
- L3600 `crossGear`
- L3613 `godLinkHeads`
- L3632 `linkGod`
- L3643 `checkForcedAttack`
- L3649 `gearFromUnder`
- L3666 `godHead`
- L3670 `execLeave`
- L4253 `payCandidates`
- L4316 `discardingPlayer`
- L4322 `execEffect`
- L9544 `useFree`
- L9591 `playFree`
- L9627 `becomeTopCreature`
- L9646 `execMove`
- L9788 `popTop`
- L9811 `faceUpShields`
- L9817 `removeFromShield`
- L9836 `selfUntargetable`
- L9843 `placeOnShield`
- L9866 `putUnder`
- L9894 `deckLookReplaced`
- L9901 `underPlaced`
- L9907 `fireHyperspatialTriggers`
- L9922 `setTapped`
- L9931 `moveTo`
- L9941 `putEvolutionFree`
- L9988 `evolveTask`
- L9992 `putIntoBattle`
- L10014 `lookAtTop`
- L10183 `awakenLink`
- L10227 `equipEvolveLink`
- L10263 `splitGodLink`
- L10275 `unlink`
- L10298 `removeOwnSeals`
- L10333 `soulRaid`
- L10366 `stacked`
- L10374 `withTargets`
- L10573 `abilityTasks`
- L10589 `fireElementEntered`
- L10599 `doublesLeave`
- L10606 `turnTriggers`
- L10616 `superTriggerLocked`
- L10624 `triggerFrom`
- L10739 `addSimultaneousSubject`
- L10751 `untapCreature`
- L10771 `graveWatchers`
- L10775 `awake`
- L10780 `triggerOthers`
- L10788 `whoMatches`
- L10793 `emit`
- L11195 `random`
- L11201 `shuffle`
- L11216 `shuffled`
- L11226 `topOfDeck`
- L11231 `draw`
- L11293 `deckToGrave`
- L11303 `shieldStays`
- L11307 `gachinkoWonBy`
- L11314 `tapPay`
- L11322 `moveCard`
- L11693 `deckLockedBy`
- L11698 `checkStateBased`
- L11769 `gameOver`
- L11797 `sendUnderToDeckBottom`
- L11812 `avertLossFromHand`
- L11835 `avertLossDestroySelf`
- L11898 `avertLossDestroyOwn`
- L11946 `avertLossUnder`
- L11962 `avertLoss`
- L12002 `name`
- L12010 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:397 · CROSS:399 · HYPERIZE:412 · CANCEL_EFFECT:421 · CONCEDE:431 · MANUAL_MOVE:434 · MANUAL_TAP:445 · MANUAL_DRAW:450 · MANUAL_SHUFFLE:455 · MANUAL_POWER:460 · MANUAL_LOG:465 · NEXT_PHASE:475 · END_TURN:478 · CHARGE_MANA:481 · PLAY_CARD:483 · ATTACK:486 · TAP_ABILITY:488

### runPhase
start:591 · draw:678 · end:688

### exec
phase:1426 · elseMana:1430 · costPick:1440 · turnSwitch:1462 · effect:1466 · denyTriggers:1503 · confirmOptional:1523 · castSpell:1543 · spellToGrave:1661 · enterBattle:1868 · leave:2271 · commandUnseal:2279 · attackSwap:2282 · attackSwapOrder:2285 · pickTrigger:2298 · stepTrigger:2301 · abilityEnd:2326 · kirifudash:2329 · attackEnd:2345 · linkRelease:2390 · hyperize:2408 · blockStep:2429 · attackResolve:2460 · directAttack:2489 · battle:2495 · battleWon:2760 · beforeBreak:2769 · breakShields:2781 · shieldTrigger:3236 · orderShieldTriggers:3239

### execLeave
stay:3832 · foeTopParity:3835 · discardSelf:3853 · effects:3856 · flipSource:3859 · foeBreaksShield:3865 · releaseCellToHyper:3869 · tapSource:3882 · tapSelf:3885 · underSource:3888 · millCheck:3891 · shedUnder:3903 · underToDeckBottom:3918 · gearBack:3928 · awakenSelf:3938 · unflip:3941 · shedTop:3957 · seal:3971 · escape:3980 · selfToMana:3990 · destroySelf:3993 · shieldToGrave:3996 · forbiddenCores:4011 · detachGear:4021 · faceUpShieldDown:4026 · faceUpShieldToGrave:4037 · avertCost:4055 · payCards:4088 · destroyOther:4150

### execEffect
draw:4332 · addManaFromDeck:4365 · addShieldFromDeck:4367 · choose:4375 · nextSummonDiscount:4380 · sealSelf:4391 · sealToDeckBottom:4394 · useTopIfNamed:4401 · eachChosen:4416 · openPack:4423 · swapShieldsDeck:4454 · castleToHand:4471 · enterOnCards:4486 · grSideways:4501 · grTopToMana:4508 · drawPerManaCivThenBottom:4515 · drawExtra:4523 · peekTopPlay:4526 · manaThenReveal:4538 · gStrikeUsed:4555 · kingCombine:4559 · gachinkoPlay:4575 · twinSpellsThenEnter:4597 · swapElementMana:4619 · markUsed:4646 · deckTopTo:4651 · revealUntilSameCost:4725 · discardRandom:4747 · discardSwap:4792 · faceDownShieldCards:4818 · topTwoAsShield:4828 · fightEach:4843 · offerTrigger:4854 · payTopCard:4857 · paidSummon:4889 · searchEvolveOntoSource:4944 · revealTopMulticolor:4964 · kingSpellDone:4971 · destroyDuplicates:4975 · seal:4993 · repeatSummonTriggers:4997 · parityLock:5004 · stackTwo:5014 · linkGods:5036 · lockSpellCost:5060 · gachinkoRepeat:5070 · revealDistinctTypes:5104 · markUsed:5125 · lockSpellCiv:5128 · graveAuraByDestroyedCost:5145 · grTopToBottom:5162 · untapFormerUnder:5174 · underRandomToGrave:5178 · discardUnder:5192 · optional:5260 · opponentMay:5270 · sBack:5274 · ifChosen:5285 · repeat:5290 · chooseDest:5334 · revealTopAll:5354 · revealUntil:5381 · revealPairByDiscard:5449 · returnThisSpell:5459 · soulRelease:5465 · winIfLastUnder:5484 · extraTurnPerTop:5492 · moveUnderMany:5499 · revealTopLure:5535 · markCreature:5563 · swapShieldDeckTop:5567 · splitPiles:5594 · raceTopThree:5618 · tuckUnder:5648 · flipAll:5665 · flipChosenPsychic:5676 · lockCostOfChosen:5691 · hyperPerChosenCost:5702 · equipChosenWeapon:5707 · attachGear:5732 · buzzRenda:5762 · upToTimes:5802 · magibomber:5812 · attachSelfToAttacker:5846 · lookAttachAura:5851 · grPerOtherAura:5887 · moveAura:5896 · grPerExcess:5903 · recastSelf:5908 · kirikoSpells:5921 · jojoMax:5961 · magiFight:5969 · setFoePower:5976 · downByChosenCards:5980 · downByHostAuras:5985 · breakAllButOne:5991 · destroyBelowEvent:6005 · showOneFoeChooses:6013 · sameCostBottom:6034 · jokersSlot:6047 · randomHandSwap:6079 · jankenStreak:6097 · extraBreakPerChosen:6109 · attackToll:6115 · repeatSpell:6132 · auraFromGraveToHost:6139 · eventUnderNeo:6153 · castSameNameFromDeck:6165 · spellRevealDuel:6179 · stripExLifeBattle:6192 · returnLeftThisTurn:6210 · forceUntap:6223 · crossFromMana:6226 · underNeoSelf:6231 · returnSelfOnWin:6244 · bottomIfNamed:6249 · summonFromTopThenDie:6265 · gearPerDragon:6287 · peekShieldPair:6311 · topThenSelfOnIt:6338 · evolveEventFromGrave:6351 · eachPickManaFaceDown:6368 · lockNameIfMulti:6384 · handBottomPerChosen:6390 · drawAllButBottom:6395 · auraFromGrave:6400 · blockedFoeDown:6406 · revealUntilDestroySmaller:6411 · tapManaQuake:6422 · revealFoePickBury:6446 · budgetPutFromManaGrave:6461 · revealAllRacePutOne:6485 · holdInHyperspatial:6510 · returnHeld:6515 · equipFromHyper:6523 · chooseRace:6549 · revealSpellsUnderSelf:6571 · castSpellUnderSelf:6583 · sabakiZ:6601 · tamaseedsBecomeCreatures:6607 · zeronLink:6610 · zeronBirth:6619 · zeroFoePower:6633 · civBury:6636 · buryOrdered:6661 · voidChoice:6676 · voidPut:6712 · crossSelf:6725 · mustAttackDestroy:6727 · underShield:6734 · crossToEvent:6753 · recross:6757 · yobinionFor:6772 · evolveOntoSelf:6783 · launcherE:6810 · returnBattlers:6841 · stripAllUnder:6847 · shuffleShields:6857 · returnUnderOfChosen:6869 · deckUnderChosen:6879 · thrillingThree:6892 · lockAllBut:6900 · manual:6918 · extraTurn:6930 · foeTopCost:6937 · addCivTurn:6946 · addRaceTurn:6950 · ifTopAll:6961 · flipAnyOwn:6968 · chosenOnTop:6979 · skipRestOfTurn:6984 · ownerTopOrBottom:6993 · chooseName:7006 · useOnce:7026 · zoneGate:7031 · dSwitchFlip:7033 · janken:7039 · evolvePerOwn:7078 · drawByIllustrator:7095 · putPerOwnCost:7109 · winGame:7118 · breakShields:7122 · doubleAttackTriggers:7125 · selfAction:7129 · graveFrom:7193 · turnStatic:7196 · unlinkGod:7225 · playFree:7244 · creaturesOntoShields:7263 · searchShowKeepOne:7290 · spergia:7315 · orderDeckTop:7329 · drawPerShieldTaken:7345 · paySuzaku:7350 · discardToCounter:7369 · foeMayCastThis:7383 · castEventSpell:7406 · foeShieldPerBuried:7417 · auraFollow:7430 · useShieldFaceUps:7442 · mayFaceUpDeckTop:7475 · cancelAttack:7489 · flipSelf:7499 · destroyTopCard:7527 · skipBattle:7545 · swapHandMana:7548 · redrawHand:7560 · splitFate:7570 · castSelfTwin:7601 · castOwnTwin:7606 · atNextTurnStart:7625 · atTurnEnd:7626 · useAbilityOf:7630 · godLink:7675 · godUnlink:7690 · swapGraveMana:7701 · shieldForce:7710 · dynamo:7726 · shieldStack:7737 · shieldPlus:7755 · handPlay:7799 · revealTopUse:7835 · ninjaChange:7925 · payMana:7945 · nextUseDiscount:7957 · reorderGr:7960 · peekTopVivid:7973 · auraFromMana:7991 · gatherAuras:8005 · moveAuraToOtherGr:8006 · destroyHostAfterBlock:8026 · revealDistinctRaces:8035 · chooseUntap:8055 · countOlUse:8068 · grSummon:8076 · afterAttack:8087 · unlockHyper:8095 · drawWhenDestroyed:8100 · protectBelowChosen:8104 · ownerChoose:8111 · deckSpellDuel:8123 · stealSpells:8152 · noUntapWhileSource:8174 · pickEachCivFromGrave:8179 · revealMatching:8199 · doubleNextEnterTrigger:8224 · borrowAbilities:8227 · bottomThenEvolveSelf:8235 · skipNextUntap:8245 · shuffleElement:8252 · chooseNumber:8265 · numberFromChosen:8275 · lookAtHand:8280 · tapOrUntap:8285 · millFoeUntilCreature:8303 · civPick:8325 · echoFoeHand:8360 · popcorn:8390 · duelistLink:8415 · foeManaZero:8443 · breakAllButChosen:8446 · markLeaveIfAttacked:8452 · openToAttack:8455 · lockPair:8458 · bottomAndRevive:8465 · revealPerHit:8482 · holdTappedBySource:8489 · unblockedDynamoBreak:8492 · revealSpellToCast:8496 · foePicksMyHand:8513 · revealUntilPair:8525 · shuffleInAndDraw:8541 · deckSameNameForChosen:8558 · gacha:8563 · colorlessExtraBreak:8571 · revealPick:8578 · handUnderCreature:8608 · formerAurasToHand:8622 · grPickSummon:8625 · formerUnderToHand:8644 · foeBuryFaceUp:8648 · putDragheartCreature:8667 · announce:8683 · loseGame:8686 · putSelfFromHand:8689 · fight:8692 · fightPair:8701 · gachinko:8738 · flipShieldFace:8767 · destroyAttackTarget:8773 · uncrossAll:8778 · millDestroyCheaper:8782 · crossFormerGears:8791 · askDiscardShield:8798 · swapBlocker:8807 · gearAndHost:8815 · forceBlock:8825 · conditional:8834 · chooseOne:8839 · lookAtTop:8873 · pickAttackTarget:8876 · redirectAttack:8892 · putSelfOnto:8907 · becomeChosen:8920 · lockAttackUpToChosenCost:8929 · enterFromGrave:8936 · castManaTwins:8939 · mekuraidDone:8975 · powerMod:8981 · grantKeyword:9005 · move:9031 · foeTappedToPile:9037 · millUntil:9043 · ownerSacrifice:9053 · bounce:9058 · toHand:9059 · shieldToHand:9060 · graveyardToHand:9061 · toMana:9062 · toGraveyard:9063 · toShield:9064 · toDeckBottom:9065 · toDeckTop:9066 · putIntoBattle:9067 · battleStrongest:9069 · destroy:9087 · ignoreStayThisTurn:9098 · tap:9101 · untap:9108 · turnFaceDown:9115 · putSelfIntoBattle:9120 · warpSummon:9127 · shuffleDeck:9139 · graveToDeckBottom:9146 · keepOneEachToDeck:9169 · graveyardToDeck:9220 · refreshHandShields:9251 · selfUnder:9282 · underOrShieldPile:9295 · revealTopUseOr:9343 · peekTopUse:9360 · powerPerTop:9395 · revealTopCard:9402 · playRevealed:9464 · soulRaid:9488 · removeOwnSeals:9490 · equipEvolveLink:9492 · awakenLink:9495 · shieldGamble:9498 · playFromHandFree:9518

### execMove
abyss:9691 · battle:9700 · under:9720 · deckTop:9723 · deckBottom:9735 · shieldTop:9737

### emit
CARD_DRAWN:10799 · CREATURE_SUMMONED:10805 · CREATURE_DESTROYED:10901 · CARD_MOVED:10955 · CREATURE_LEFT:10995 · ATTACK_DECLARED:11007 · CREATURE_TAPPED:11039 · SHIELD_LEFT:11054 · UNDER_LEFT:11069 · CARD_TARGETED:11076 · BLOCKED:11083 · BATTLE_WON:11093 · TURN_STARTED:11113 · TURN_ENDED:11116 · BROKE_SHIELDS:11119 · SHIELD_BROKEN:11127 · SHIELD_ADDED:11132 · CARD_DISCARDED:11139 · CARD_PLAYED:11167 · SPELL_CAST:11177

