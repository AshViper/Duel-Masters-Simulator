---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1697行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L70 fn `creatureIfMet`
- L82 fn `asTamaseed`
- L90 fn `withGodLinks`
- L111 **export** fn `godLinkKinds`
- L118 **export** fn `psychicBackDef`
- L130 fn `withSouls`
- L150 fn `withSurvivors`
- L164 **export** fn `forbiddenDef`
- L188 **export** fn `isIgnored`
- L198 **export** fn `battleCards`
- L204 **export** fn `battleAndFields`
- L209 **export** fn `castleShields`
- L213 **export** fn `isCastleDef`
- L218 **export** fn `canSummonFromZone`
- L228 **export** fn `canChargeCard`
- L236 **export** fn `graveManaLocked`
- L242 **export** fn `zoneSummonSource`
- L259 fn `shieldCopyDef`
- L267 fn `hyperDef`
- L284 **export** fn `hyperizeCandidates`
- L302 **export** fn `manaHasAllCivs`
- L315 fn `payCivs`
- L322 fn `hasRace`
- L326 **export** fn `matchFilter`
- L336 **export** fn `matchTwinSpellSide`
- L345 fn `matchFilterImpl`
- L458 **export** fn `canTapAbility`
- L465 **export** fn `gearsOn`
- L470 **export** fn `matchFace`
- L492 **export** interface `ActiveStatic`
- L499 **export** fn `activeStatics`
- L503 fn `activeStaticsImpl`
- L524 **export** fn `abilitiesIgnored`
- L532 fn `turnIgnored`
- L546 fn `permanentIgnores`
- L557 **export** fn `spellEffectsIgnored`
- L564 fn `namedIgnored`
- L573 **export** fn `cardLabel`
- L590 **export** fn `shieldTriggerIgnored`
- L607 **export** fn `shieldTriggerLocked`
- L615 fn `ownerMatches`
- L619 fn `appliesToCreature`
- L629 fn `mergeKeywords`
- L644 **export** fn `keywords`
- L648 fn `keywordsImpl`
- L665 **export** fn `withoutAttackLocks`
- L671 **export** fn `ignoresAttackLocks`
- L675 **export** fn `power`
- L679 fn `powerImpl`
- L699 **export** fn `breakerCount`
- L719 fn `justDiving`
- L726 **export** fn `isUntargetable`
- L736 **export** fn `cannotBeAttacked`
- L742 **export** fn `oncePerTurnCostMods`
- L763 **export** fn `effectiveCost`
- L767 fn `effectiveCostImpl`
- L837 fn `civFloor`
- L842 **export** fn `evolveCount`
- L847 fn `bestEvolveTotal`
- L854 **export** fn `usesHyperEnergy`
- L862 **export** fn `sasageruCandidates`
- L874 **export** fn `minimalSacrifice`
- L889 **export** fn `playLimitReached`
- L904 **export** fn `isAura`
- L908 **export** fn `isCrossGear`
- L913 **export** fn `isGrCard`
- L918 **export** fn `canCross`
- L928 **export** fn `cannotLeaveNow`
- L938 **export** fn `cannotLose`
- L948 **export** fn `handProtected`
- L953 **export** fn `forcedAttackers`
- L958 **export** fn `entryBlocked`
- L969 **export** fn `useBlocked`
- L987 **export** fn `freeCross`
- L992 **export** fn `crossCost`
- L996 **export** fn `playRestriction`
- L1030 **export** fn `isSummoningSick`
- L1039 **export** fn `canAttackWith`
- L1043 fn `canAttackWithImpl`
- L1062 **export** fn `attackTargets`
- L1066 fn `attackTargetsImpl`
- L1105 **export** fn `blockersFor`
- L1133 fn `wantsPermanent`
- L1137 **export** fn `targetCandidates`
- L1166 **export** fn `countQuantity`
- L1191 **export** fn `evalCondition`
- L1358 fn `simpleSpec`
- L1363 **export** fn `multiEvolveSpec`
- L1368 **export** fn `evolveSourceCandidates`
- L1381 **export** fn `validEvolveSources`
- L1392 **export** fn `defaultEvolveSources`
- L1416 **export** fn `evolutionBases`
- L1432 fn `matchesEvolvesFrom`
- L1441 **export** fn `canBeEvolutionSource`
- L1455 **export** fn `choosePayment`
- L1462 **export** fn `untappedPaySources`
- L1470 **export** fn `manaNumber`
- L1475 **export** fn `payMana`
- L1523 fn `assignCivs`
- L1541 **export** fn `altCost`
- L1563 **export** fn `altPayment`
- L1568 **export** fn `altPlaysOf`
- L1583 **export** fn `altUsable`
- L1598 **export** fn `canPlayAlt`
- L1606 **export** fn `fushigiCandidates`
- L1610 **export** fn `canPlay`
- L1614 fn `canPlayImpl`
- L1634 **export** fn `untappedManaCount`
- L1639 **export** fn `resolvingSpells`
- L1646 **export** fn `handCards`
- L1653 **export** fn `zoneList`
- L1657 **export** fn `isIdle`
- L1661 **export** fn `instancesIn`
- L1666 **export** fn `attackSwapCandidates`
- L1693 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1193 · and:1195 · or:1197 · compare:1199 · attackedThisTurn:1204 · selfIsEvolution:1206 · summonedThisTurn:1212 · castThisTurn:1214 · turnTally:1216 · chosenDistinctNames:1226 · didNot:1230 · leftBattleThisTurn:1232 · shieldLeftThisTurn:1234 · enteredFreeThisTurn:1236 · nthAttackThisTurn:1238 · enteredNamedThisTurn:1240 · firstAttackThisTurn:1242 · crossed:1244 · entry:1248 · godLinked:1257 · shieldForce:1259 · selfPower:1263 · paidWithRace:1268 · hadUnderCost:1270 · godLinkCount:1272 · selfMatches:1274 · attackingPlayer:1276 · shieldAddedThisTurn:1278 · destroyedThisTurn:1280 · selfAttacking:1282 · civsInBattle:1284 · gearAttached:1296 · selfTapped:1300 · wonBattleThisTurn:1302 · selfEnteredThisTurn:1304 · attackedWithPower:1306 · subjectEnteredFree:1310 · enteredThisTurn:1312 · underCount:1316 · opponentTurn:1318 · inExtraTurn:1320 · shieldsBrokenThisTurn:1322 · playedFreeThisTurn:1324 · enteredByRevolution:1328 · usedThisTurn:1330 · chosenMatches:1332 · selfEnteredByAlt:1336 · selfHyper:1338 · selfSealed:1340 · manaPutThisTurn:1342 · selfUntappedAtStart:1344 · firstTapThisTurn:1346

