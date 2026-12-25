---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（11170行）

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
- L11165 **export** fn `cancelableSource`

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
- L3190 `hasShieldTrigger`
- L3196 `execShieldTrigger`
- L3256 `spellTriggerGranted`
- L3262 `shieldPlusUsed`
- L3267 `castlePlaced`
- L3272 `chosenCount`
- L3279 `conditionalTrigger`
- L3288 `execAttackSwap`
- L3372 `carryAttackCount`
- L3381 `stackFromBattle`
- L3412 `execCommandUnseal`
- L3469 `finalField`
- L3475 `sealsLocked`
- L3484 `sealCard`
- L3503 `afterSealRemoved`
- L3531 `crossGear`
- L3538 `godLinkHeads`
- L3557 `linkGod`
- L3568 `checkForcedAttack`
- L3574 `gearFromUnder`
- L3591 `godHead`
- L3595 `execLeave`
- L4156 `payCandidates`
- L4219 `discardingPlayer`
- L4225 `execEffect`
- L8781 `useFree`
- L8828 `playFree`
- L8864 `becomeTopCreature`
- L8883 `execMove`
- L9025 `popTop`
- L9048 `faceUpShields`
- L9054 `removeFromShield`
- L9073 `selfUntargetable`
- L9080 `placeOnShield`
- L9103 `putUnder`
- L9131 `deckLookReplaced`
- L9138 `underPlaced`
- L9144 `fireHyperspatialTriggers`
- L9159 `setTapped`
- L9168 `moveTo`
- L9178 `putEvolutionFree`
- L9225 `evolveTask`
- L9229 `putIntoBattle`
- L9251 `lookAtTop`
- L9420 `awakenLink`
- L9464 `equipEvolveLink`
- L9500 `splitGodLink`
- L9512 `unlink`
- L9535 `removeOwnSeals`
- L9570 `soulRaid`
- L9603 `stacked`
- L9611 `withTargets`
- L9810 `abilityTasks`
- L9826 `fireElementEntered`
- L9836 `doublesLeave`
- L9843 `turnTriggers`
- L9853 `superTriggerLocked`
- L9857 `triggerFrom`
- L9946 `addSimultaneousSubject`
- L9958 `untapCreature`
- L9974 `graveWatchers`
- L9978 `awake`
- L9983 `triggerOthers`
- L9991 `whoMatches`
- L9996 `emit`
- L10387 `random`
- L10393 `shuffle`
- L10408 `shuffled`
- L10418 `topOfDeck`
- L10423 `draw`
- L10485 `deckToGrave`
- L10495 `shieldStays`
- L10499 `gachinkoWonBy`
- L10506 `tapPay`
- L10514 `moveCard`
- L10858 `deckLockedBy`
- L10863 `checkStateBased`
- L10928 `gameOver`
- L10956 `sendUnderToDeckBottom`
- L10971 `avertLossFromHand`
- L10994 `avertLossDestroySelf`
- L11049 `avertLossDestroyOwn`
- L11095 `avertLossUnder`
- L11111 `avertLoss`
- L11151 `name`
- L11159 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:393 · CROSS:395 · HYPERIZE:408 · CANCEL_EFFECT:417 · CONCEDE:427 · MANUAL_MOVE:430 · MANUAL_TAP:441 · MANUAL_DRAW:446 · MANUAL_SHUFFLE:451 · MANUAL_POWER:456 · MANUAL_LOG:461 · NEXT_PHASE:471 · END_TURN:474 · CHARGE_MANA:477 · PLAY_CARD:479 · ATTACK:482 · TAP_ABILITY:484

### runPhase
start:585 · draw:672 · end:682

### exec
phase:1411 · elseMana:1415 · costPick:1425 · turnSwitch:1447 · effect:1451 · denyTriggers:1488 · confirmOptional:1508 · castSpell:1528 · spellToGrave:1646 · enterBattle:1853 · leave:2249 · commandUnseal:2257 · attackSwap:2260 · attackSwapOrder:2263 · pickTrigger:2276 · stepTrigger:2279 · abilityEnd:2304 · kirifudash:2307 · attackEnd:2323 · linkRelease:2366 · hyperize:2384 · blockStep:2405 · attackResolve:2436 · directAttack:2465 · battle:2471 · battleWon:2721 · beforeBreak:2730 · breakShields:2742 · shieldTrigger:3167 · orderShieldTriggers:3170

### execLeave
stay:3757 · foeTopParity:3760 · discardSelf:3778 · effects:3781 · flipSource:3784 · foeBreaksShield:3790 · releaseCellToHyper:3794 · tapSource:3807 · tapSelf:3810 · underSource:3813 · millCheck:3816 · shedUnder:3828 · underToDeckBottom:3843 · gearBack:3853 · awakenSelf:3863 · unflip:3866 · shedTop:3882 · seal:3896 · escape:3905 · selfToMana:3915 · destroySelf:3918 · shieldToGrave:3921 · forbiddenCores:3936 · detachGear:3946 · faceUpShieldDown:3951 · faceUpShieldToGrave:3962 · avertCost:3980 · payCards:4013 · destroyOther:4053

### execEffect
draw:4235 · addManaFromDeck:4268 · addShieldFromDeck:4270 · choose:4278 · nextSummonDiscount:4283 · sealSelf:4294 · sealToDeckBottom:4297 · useTopIfNamed:4304 · eachChosen:4319 · openPack:4326 · swapShieldsDeck:4357 · castleToHand:4374 · enterOnCards:4389 · grSideways:4404 · grTopToMana:4411 · drawPerManaCivThenBottom:4418 · drawExtra:4426 · peekTopPlay:4429 · manaThenReveal:4441 · gStrikeUsed:4458 · kingCombine:4461 · gachinkoPlay:4477 · twinSpellsThenEnter:4499 · swapElementMana:4521 · markUsed:4548 · deckTopTo:4553 · revealUntilSameCost:4627 · discardRandom:4649 · discardSwap:4694 · faceDownShieldCards:4720 · topTwoAsShield:4730 · fightEach:4745 · offerTrigger:4756 · payTopCard:4759 · paidSummon:4791 · searchEvolveOntoSource:4846 · revealTopMulticolor:4866 · kingSpellDone:4873 · destroyDuplicates:4877 · seal:4895 · repeatSummonTriggers:4899 · parityLock:4906 · stackTwo:4916 · linkGods:4938 · lockSpellCost:4962 · gachinkoRepeat:4972 · revealDistinctTypes:5006 · markUsed:5027 · lockSpellCiv:5030 · graveAuraByDestroyedCost:5047 · grTopToBottom:5064 · untapFormerUnder:5076 · underRandomToGrave:5080 · discardUnder:5094 · optional:5162 · opponentMay:5172 · sBack:5176 · ifChosen:5187 · repeat:5192 · chooseDest:5234 · revealTopAll:5254 · revealUntil:5281 · revealPairByDiscard:5349 · returnThisSpell:5359 · soulRelease:5365 · winIfLastUnder:5384 · extraTurnPerTop:5392 · moveUnderMany:5399 · revealTopLure:5435 · markCreature:5463 · swapShieldDeckTop:5467 · splitPiles:5494 · raceTopThree:5518 · tuckUnder:5548 · flipAll:5565 · flipChosenPsychic:5576 · lockCostOfChosen:5591 · hyperPerChosenCost:5602 · equipChosenWeapon:5607 · attachGear:5632 · buzzRenda:5662 · upToTimes:5702 · magibomber:5712 · attachSelfToAttacker:5746 · lookAttachAura:5751 · grPerOtherAura:5787 · moveAura:5796 · grPerExcess:5803 · recastSelf:5808 · kirikoSpells:5821 · jojoMax:5861 · magiFight:5869 · auraFromGrave:5875 · blockedFoeDown:5881 · revealUntilDestroySmaller:5886 · tapManaQuake:5897 · revealFoePickBury:5921 · budgetPutFromManaGrave:5936 · revealAllRacePutOne:5960 · holdInHyperspatial:5985 · returnHeld:5990 · equipFromHyper:5998 · chooseRace:6024 · revealSpellsUnderSelf:6046 · castSpellUnderSelf:6058 · sabakiZ:6076 · tamaseedsBecomeCreatures:6082 · zeronLink:6085 · zeronBirth:6094 · zeroFoePower:6108 · civBury:6111 · buryOrdered:6136 · voidChoice:6151 · voidPut:6187 · crossSelf:6200 · mustAttackDestroy:6202 · underShield:6209 · crossToEvent:6228 · recross:6232 · yobinionFor:6247 · evolveOntoSelf:6258 · launcherE:6285 · returnBattlers:6316 · stripAllUnder:6322 · shuffleShields:6332 · returnUnderOfChosen:6344 · deckUnderChosen:6354 · thrillingThree:6367 · lockAllBut:6375 · manual:6393 · extraTurn:6405 · foeTopCost:6412 · addCivTurn:6421 · addRaceTurn:6425 · ifTopAll:6436 · flipAnyOwn:6443 · chosenOnTop:6454 · skipRestOfTurn:6459 · ownerTopOrBottom:6468 · chooseName:6481 · useOnce:6501 · zoneGate:6506 · dSwitchFlip:6508 · janken:6514 · evolvePerOwn:6553 · drawByIllustrator:6570 · putPerOwnCost:6584 · winGame:6593 · breakShields:6597 · doubleAttackTriggers:6600 · selfAction:6604 · turnStatic:6668 · unlinkGod:6697 · playFree:6716 · cancelAttack:6735 · flipSelf:6745 · destroyTopCard:6773 · skipBattle:6791 · swapHandMana:6794 · redrawHand:6806 · splitFate:6816 · castSelfTwin:6847 · castOwnTwin:6852 · atNextTurnStart:6871 · atTurnEnd:6872 · useAbilityOf:6876 · godLink:6921 · godUnlink:6936 · swapGraveMana:6947 · shieldForce:6956 · dynamo:6972 · shieldStack:6983 · shieldPlus:7001 · handPlay:7045 · revealTopUse:7081 · ninjaChange:7171 · payMana:7191 · nextUseDiscount:7203 · reorderGr:7206 · peekTopVivid:7219 · auraFromMana:7237 · gatherAuras:7251 · moveAuraToOtherGr:7252 · destroyHostAfterBlock:7272 · revealDistinctRaces:7281 · chooseUntap:7301 · countOlUse:7314 · grSummon:7322 · afterAttack:7333 · unlockHyper:7341 · drawWhenDestroyed:7346 · protectBelowChosen:7350 · ownerChoose:7357 · deckSpellDuel:7369 · stealSpells:7398 · noUntapWhileSource:7420 · pickEachCivFromGrave:7425 · revealMatching:7445 · doubleNextEnterTrigger:7470 · borrowAbilities:7473 · bottomThenEvolveSelf:7481 · skipNextUntap:7491 · shuffleElement:7498 · chooseNumber:7511 · numberFromChosen:7521 · lookAtHand:7526 · tapOrUntap:7531 · millFoeUntilCreature:7549 · civPick:7571 · echoFoeHand:7606 · popcorn:7636 · duelistLink:7661 · foeManaZero:7689 · breakAllButChosen:7692 · markLeaveIfAttacked:7698 · openToAttack:7701 · lockPair:7704 · bottomAndRevive:7711 · revealPerHit:7728 · holdTappedBySource:7735 · unblockedDynamoBreak:7738 · revealSpellToCast:7742 · foePicksMyHand:7759 · revealUntilPair:7771 · shuffleInAndDraw:7787 · deckSameNameForChosen:7804 · colorlessExtraBreak:7809 · revealPick:7816 · handUnderCreature:7846 · formerAurasToHand:7860 · grPickSummon:7863 · formerUnderToHand:7882 · foeBuryFaceUp:7886 · putDragheartCreature:7905 · announce:7921 · loseGame:7924 · putSelfFromHand:7927 · fight:7930 · fightPair:7939 · gachinko:7976 · flipShieldFace:8005 · destroyAttackTarget:8011 · uncrossAll:8016 · millDestroyCheaper:8020 · crossFormerGears:8029 · askDiscardShield:8036 · swapBlocker:8045 · gearAndHost:8053 · forceBlock:8063 · conditional:8072 · chooseOne:8077 · lookAtTop:8111 · pickAttackTarget:8114 · redirectAttack:8130 · putSelfOnto:8145 · becomeChosen:8158 · lockAttackUpToChosenCost:8167 · enterFromGrave:8174 · castManaTwins:8177 · mekuraidDone:8213 · powerMod:8219 · grantKeyword:8242 · move:8268 · foeTappedToPile:8274 · millUntil:8280 · ownerSacrifice:8290 · bounce:8295 · toHand:8296 · shieldToHand:8297 · graveyardToHand:8298 · toMana:8299 · toGraveyard:8300 · toShield:8301 · toDeckBottom:8302 · toDeckTop:8303 · putIntoBattle:8304 · battleStrongest:8306 · destroy:8324 · ignoreStayThisTurn:8335 · tap:8338 · untap:8345 · turnFaceDown:8352 · putSelfIntoBattle:8357 · warpSummon:8364 · shuffleDeck:8376 · graveToDeckBottom:8383 · keepOneEachToDeck:8406 · graveyardToDeck:8457 · refreshHandShields:8488 · selfUnder:8519 · underOrShieldPile:8532 · revealTopUseOr:8580 · peekTopUse:8597 · powerPerTop:8632 · revealTopCard:8639 · playRevealed:8701 · soulRaid:8725 · removeOwnSeals:8727 · equipEvolveLink:8729 · awakenLink:8732 · shieldGamble:8735 · playFromHandFree:8755

### execMove
abyss:8928 · battle:8937 · under:8957 · deckTop:8960 · deckBottom:8972 · shieldTop:8974

### emit
CARD_DRAWN:10002 · CREATURE_SUMMONED:10008 · CREATURE_DESTROYED:10102 · CARD_MOVED:10153 · CREATURE_LEFT:10193 · ATTACK_DECLARED:10205 · CREATURE_TAPPED:10236 · SHIELD_LEFT:10251 · UNDER_LEFT:10266 · CARD_TARGETED:10273 · BLOCKED:10280 · BATTLE_WON:10289 · TURN_STARTED:10307 · TURN_ENDED:10310 · BROKE_SHIELDS:10313 · SHIELD_BROKEN:10321 · SHIELD_ADDED:10326 · CARD_DISCARDED:10333 · CARD_PLAYED:10360 · SPELL_CAST:10370

