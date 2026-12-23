---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10883行）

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
- L10878 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L781 `chargeMana`
- L794 `auraAttached`
- L804 `playCard`
- L919 `picksOwnShields`
- L925 `playAlt`
- L945 `payAlt`
- L1035 `battleBonus`
- L1054 `attack`
- L1092 `respond`
- L1115 `run`
- L1151 `insertFront`
- L1155 `flushTriggers`
- L1176 `faceDownUntapped`
- L1180 `offerHandTriggers`
- L1237 `pickManaToUntap`
- L1253 `gateCandidates`
- L1260 `gateReady`
- L1270 `fireZoneGates`
- L1286 `execZoneGate`
- L1329 `addTrigger`
- L1334 `execPickTrigger`
- L1360 `takeResponse`
- L1367 `holdDiscard`
- L1380 `noteUse`
- L1385 `effectTasks`
- L1390 `exec`
- L3149 `hasShieldTrigger`
- L3155 `execShieldTrigger`
- L3215 `spellTriggerGranted`
- L3222 `chosenCount`
- L3229 `conditionalTrigger`
- L3238 `execAttackSwap`
- L3322 `carryAttackCount`
- L3331 `stackFromBattle`
- L3362 `execCommandUnseal`
- L3419 `finalField`
- L3425 `sealsLocked`
- L3434 `sealCard`
- L3453 `afterSealRemoved`
- L3481 `crossGear`
- L3488 `godLinkHeads`
- L3507 `linkGod`
- L3518 `checkForcedAttack`
- L3524 `gearFromUnder`
- L3541 `godHead`
- L3545 `execLeave`
- L4065 `payCandidates`
- L4127 `discardingPlayer`
- L4133 `execEffect`
- L8572 `useFree`
- L8619 `playFree`
- L8655 `becomeTopCreature`
- L8674 `execMove`
- L8816 `popTop`
- L8839 `faceUpShields`
- L8845 `removeFromShield`
- L8863 `placeOnShield`
- L8886 `putUnder`
- L8914 `deckLookReplaced`
- L8921 `underPlaced`
- L8927 `fireHyperspatialTriggers`
- L8942 `setTapped`
- L8951 `moveTo`
- L8961 `putEvolutionFree`
- L9008 `evolveTask`
- L9012 `putIntoBattle`
- L9034 `lookAtTop`
- L9202 `awakenLink`
- L9246 `equipEvolveLink`
- L9282 `splitGodLink`
- L9294 `unlink`
- L9316 `removeOwnSeals`
- L9351 `soulRaid`
- L9384 `stacked`
- L9392 `withTargets`
- L9590 `abilityTasks`
- L9606 `fireElementEntered`
- L9616 `doublesLeave`
- L9623 `turnTriggers`
- L9633 `superTriggerLocked`
- L9637 `triggerFrom`
- L9708 `addSimultaneousSubject`
- L9720 `untapCreature`
- L9736 `graveWatchers`
- L9740 `awake`
- L9745 `triggerOthers`
- L9753 `whoMatches`
- L9758 `emit`
- L10148 `random`
- L10154 `shuffle`
- L10169 `topOfDeck`
- L10174 `draw`
- L10236 `deckToGrave`
- L10246 `shieldStays`
- L10250 `moveCard`
- L10569 `deckLockedBy`
- L10574 `checkStateBased`
- L10639 `gameOver`
- L10665 `sendUnderToDeckBottom`
- L10680 `avertLossFromHand`
- L10703 `avertLossDestroySelf`
- L10758 `avertLossDestroyOwn`
- L10804 `avertLossUnder`
- L10820 `avertLoss`
- L10864 `name`
- L10872 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1393 · elseMana:1397 · costPick:1407 · turnSwitch:1429 · effect:1433 · denyTriggers:1470 · confirmOptional:1490 · castSpell:1510 · spellToGrave:1628 · enterBattle:1833 · leave:2226 · commandUnseal:2234 · attackSwap:2237 · attackSwapOrder:2240 · pickTrigger:2253 · stepTrigger:2256 · abilityEnd:2281 · kirifudash:2284 · attackEnd:2300 · linkRelease:2343 · hyperize:2361 · blockStep:2382 · attackResolve:2413 · directAttack:2442 · battle:2448 · battleWon:2692 · beforeBreak:2696 · breakShields:2708 · shieldTrigger:3126 · orderShieldTriggers:3129

### execLeave
stay:3689 · foeTopParity:3692 · discardSelf:3710 · effects:3713 · flipSource:3716 · foeBreaksShield:3722 · releaseCellToHyper:3726 · tapSource:3739 · tapSelf:3742 · underSource:3745 · millCheck:3748 · shedUnder:3760 · underToDeckBottom:3775 · gearBack:3785 · awakenSelf:3795 · unflip:3798 · shedTop:3812 · seal:3826 · escape:3835 · selfToMana:3845 · destroySelf:3848 · shieldToGrave:3851 · forbiddenCores:3866 · detachGear:3876 · faceUpShieldDown:3881 · faceUpShieldToGrave:3892 · avertCost:3910 · payCards:3943 · destroyOther:3982

### execEffect
draw:4143 · addManaFromDeck:4176 · addShieldFromDeck:4178 · choose:4186 · nextSummonDiscount:4191 · sealSelf:4202 · sealToDeckBottom:4205 · useTopIfNamed:4212 · eachChosen:4227 · openPack:4234 · swapShieldsDeck:4265 · castleToHand:4282 · enterOnCards:4297 · grSideways:4312 · grTopToMana:4319 · drawPerManaCivThenBottom:4326 · drawExtra:4334 · peekTopPlay:4337 · manaThenReveal:4349 · gStrikeUsed:4366 · kingCombine:4369 · gachinkoPlay:4381 · twinSpellsThenEnter:4403 · swapElementMana:4425 · markUsed:4452 · deckTopTo:4457 · revealUntilSameCost:4531 · discardRandom:4553 · discardSwap:4597 · faceDownShieldCards:4623 · topTwoAsShield:4633 · fightEach:4648 · offerTrigger:4659 · payTopCard:4662 · paidSummon:4694 · searchEvolveOntoSource:4749 · revealTopMulticolor:4769 · kingSpellDone:4776 · destroyDuplicates:4780 · seal:4798 · repeatSummonTriggers:4802 · parityLock:4809 · stackTwo:4819 · linkGods:4841 · lockSpellCost:4865 · gachinkoRepeat:4875 · revealDistinctTypes:4908 · markUsed:4929 · lockSpellCiv:4932 · graveAuraByDestroyedCost:4949 · grTopToBottom:4966 · untapFormerUnder:4978 · underRandomToGrave:4982 · discardUnder:4996 · optional:5062 · opponentMay:5072 · sBack:5076 · ifChosen:5087 · repeat:5092 · chooseDest:5130 · revealTopAll:5150 · revealUntil:5177 · revealPairByDiscard:5241 · returnThisSpell:5251 · soulRelease:5254 · winIfLastUnder:5272 · extraTurnPerTop:5280 · moveUnderMany:5287 · revealTopLure:5323 · markCreature:5351 · swapShieldDeckTop:5355 · splitPiles:5382 · raceTopThree:5406 · tuckUnder:5436 · flipAll:5453 · flipChosenPsychic:5464 · lockCostOfChosen:5479 · hyperPerChosenCost:5490 · equipChosenWeapon:5495 · attachGear:5520 · buzzRenda:5550 · upToTimes:5590 · magibomber:5600 · attachSelfToAttacker:5634 · lookAttachAura:5639 · grPerOtherAura:5675 · moveAura:5684 · grPerExcess:5691 · recastSelf:5696 · kirikoSpells:5709 · jojoMax:5749 · magiFight:5757 · auraFromGrave:5763 · blockedFoeDown:5769 · revealUntilDestroySmaller:5774 · tapManaQuake:5785 · revealFoePickBury:5809 · budgetPutFromManaGrave:5824 · revealAllRacePutOne:5848 · holdInHyperspatial:5873 · returnHeld:5878 · equipFromHyper:5886 · chooseRace:5912 · revealSpellsUnderSelf:5934 · castSpellUnderSelf:5946 · sabakiZ:5964 · tamaseedsBecomeCreatures:5970 · zeronLink:5973 · zeronBirth:5982 · zeroFoePower:5996 · civBury:5999 · buryOrdered:6024 · voidChoice:6039 · voidPut:6075 · crossSelf:6088 · mustAttackDestroy:6090 · underShield:6097 · crossToEvent:6115 · recross:6119 · yobinionFor:6134 · evolveOntoSelf:6145 · launcherE:6172 · returnBattlers:6203 · stripAllUnder:6209 · shuffleShields:6219 · returnUnderOfChosen:6231 · deckUnderChosen:6241 · thrillingThree:6254 · lockAllBut:6262 · manual:6280 · extraTurn:6292 · foeTopCost:6299 · addRaceTurn:6308 · ifTopAll:6319 · flipAnyOwn:6326 · chosenOnTop:6337 · skipRestOfTurn:6342 · ownerTopOrBottom:6351 · chooseName:6364 · useOnce:6384 · zoneGate:6389 · dSwitchFlip:6391 · janken:6397 · evolvePerOwn:6436 · drawByIllustrator:6453 · putPerOwnCost:6467 · winGame:6476 · breakShields:6480 · selfAction:6483 · turnStatic:6547 · unlinkGod:6576 · playFree:6595 · cancelAttack:6614 · flipSelf:6624 · destroyTopCard:6648 · skipBattle:6666 · swapHandMana:6669 · redrawHand:6681 · splitFate:6691 · castSelfTwin:6722 · castOwnTwin:6727 · atNextTurnStart:6746 · atTurnEnd:6747 · useAbilityOf:6751 · godLink:6796 · godUnlink:6811 · swapGraveMana:6822 · shieldForce:6831 · dynamo:6847 · shieldPlus:6858 · handPlay:6900 · revealTopUse:6936 · ninjaChange:7026 · payMana:7046 · nextUseDiscount:7058 · reorderGr:7061 · peekTopVivid:7074 · auraFromMana:7092 · gatherAuras:7106 · moveAuraToOtherGr:7107 · destroyHostAfterBlock:7127 · revealDistinctRaces:7136 · chooseUntap:7156 · countOlUse:7169 · grSummon:7177 · afterAttack:7188 · unlockHyper:7196 · drawWhenDestroyed:7201 · protectBelowChosen:7205 · ownerChoose:7212 · deckSpellDuel:7224 · stealSpells:7253 · noUntapWhileSource:7275 · pickEachCivFromGrave:7280 · revealMatching:7300 · doubleNextEnterTrigger:7325 · borrowAbilities:7328 · bottomThenEvolveSelf:7336 · skipNextUntap:7346 · shuffleElement:7353 · chooseNumber:7366 · numberFromChosen:7376 · lookAtHand:7381 · tapOrUntap:7386 · millFoeUntilCreature:7404 · civPick:7426 · echoFoeHand:7461 · popcorn:7491 · duelistLink:7516 · foeManaZero:7544 · breakAllButChosen:7547 · markLeaveIfAttacked:7553 · openToAttack:7556 · lockPair:7559 · bottomAndRevive:7566 · revealPerHit:7583 · holdTappedBySource:7590 · unblockedDynamoBreak:7593 · revealSpellToCast:7597 · foePicksMyHand:7614 · deckSameNameForChosen:7626 · colorlessExtraBreak:7631 · revealPick:7638 · handUnderCreature:7668 · formerAurasToHand:7682 · grPickSummon:7685 · formerUnderToHand:7704 · foeBuryFaceUp:7708 · putDragheartCreature:7727 · announce:7743 · loseGame:7746 · putSelfFromHand:7749 · fight:7752 · fightPair:7761 · gachinko:7798 · flipShieldFace:7826 · destroyAttackTarget:7832 · uncrossAll:7837 · millDestroyCheaper:7841 · crossFormerGears:7850 · askDiscardShield:7857 · swapBlocker:7866 · gearAndHost:7874 · forceBlock:7884 · conditional:7893 · chooseOne:7898 · lookAtTop:7932 · pickAttackTarget:7935 · redirectAttack:7951 · putSelfOnto:7966 · becomeChosen:7979 · lockAttackUpToChosenCost:7988 · enterFromGrave:7995 · castManaTwins:7998 · mekuraidDone:8034 · powerMod:8040 · grantKeyword:8063 · move:8089 · foeTappedToPile:8095 · millUntil:8101 · ownerSacrifice:8111 · bounce:8116 · toHand:8117 · shieldToHand:8118 · graveyardToHand:8119 · toMana:8120 · toGraveyard:8121 · toShield:8122 · toDeckBottom:8123 · toDeckTop:8124 · putIntoBattle:8125 · destroy:8127 · ignoreStayThisTurn:8138 · tap:8141 · untap:8148 · turnFaceDown:8155 · putSelfIntoBattle:8160 · warpSummon:8167 · shuffleDeck:8179 · graveToDeckBottom:8186 · keepOneEachToDeck:8209 · graveyardToDeck:8260 · refreshHandShields:8291 · selfUnder:8322 · underOrShieldPile:8335 · revealTopUseOr:8383 · peekTopUse:8400 · revealTopCard:8435 · playRevealed:8492 · soulRaid:8516 · removeOwnSeals:8518 · equipEvolveLink:8520 · awakenLink:8523 · shieldGamble:8526 · playFromHandFree:8546

### execMove
abyss:8719 · battle:8728 · under:8748 · deckTop:8751 · deckBottom:8763 · shieldTop:8765

### emit
CARD_DRAWN:9764 · CREATURE_SUMMONED:9770 · CREATURE_DESTROYED:9864 · CARD_MOVED:9915 · CREATURE_LEFT:9955 · ATTACK_DECLARED:9967 · CREATURE_TAPPED:9998 · SHIELD_LEFT:10013 · UNDER_LEFT:10028 · CARD_TARGETED:10035 · BLOCKED:10042 · BATTLE_WON:10051 · TURN_STARTED:10068 · TURN_ENDED:10071 · BROKE_SHIELDS:10074 · SHIELD_BROKEN:10082 · SHIELD_ADDED:10087 · CARD_DISCARDED:10094 · CARD_PLAYED:10121 · SPELL_CAST:10131

