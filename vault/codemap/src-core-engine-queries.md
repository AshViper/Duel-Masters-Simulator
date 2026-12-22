---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1732行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L71 fn `creatureIfMet`
- L83 fn `asTamaseed`
- L91 fn `withGodLinks`
- L112 **export** fn `godLinkKinds`
- L119 **export** fn `psychicBackDef`
- L131 fn `withSouls`
- L151 fn `withSurvivors`
- L165 **export** fn `forbiddenDef`
- L189 **export** fn `isIgnored`
- L199 **export** fn `battleCards`
- L205 **export** fn `battleAndFields`
- L210 **export** fn `castleShields`
- L214 **export** fn `isCastleDef`
- L219 **export** fn `canSummonFromZone`
- L229 **export** fn `canChargeCard`
- L237 **export** fn `graveManaLocked`
- L243 **export** fn `zoneSummonSource`
- L260 fn `shieldCopyDef`
- L268 fn `hyperDef`
- L285 **export** fn `hyperizeCandidates`
- L303 **export** fn `manaHasAllCivs`
- L316 fn `payCivs`
- L323 fn `hasRace`
- L327 **export** fn `matchFilter`
- L337 **export** fn `matchTwinSpellSide`
- L346 fn `matchFilterImpl`
- L465 **export** fn `canTapAbility`
- L472 **export** fn `gearsOn`
- L477 **export** fn `matchFace`
- L500 **export** interface `ActiveStatic`
- L507 **export** fn `activeStatics`
- L511 fn `activeStaticsImpl`
- L532 **export** fn `abilitiesIgnored`
- L540 fn `turnIgnored`
- L554 fn `permanentIgnores`
- L565 **export** fn `spellEffectsIgnored`
- L572 fn `namedIgnored`
- L581 **export** fn `cardLabel`
- L598 **export** fn `shieldTriggerIgnored`
- L615 **export** fn `shieldTriggerLocked`
- L623 fn `ownerMatches`
- L627 fn `appliesToCreature`
- L637 fn `mergeKeywords`
- L652 **export** fn `keywords`
- L656 fn `keywordsImpl`
- L673 **export** fn `withoutAttackLocks`
- L679 **export** fn `ignoresAttackLocks`
- L683 **export** fn `power`
- L687 fn `powerImpl`
- L707 **export** fn `breakerCount`
- L727 fn `justDiving`
- L734 **export** fn `isUntargetable`
- L744 **export** fn `cannotBeAttacked`
- L750 **export** fn `oncePerTurnCostMods`
- L771 **export** fn `effectiveCost`
- L775 fn `effectiveCostImpl`
- L845 fn `civFloor`
- L850 **export** fn `evolveCount`
- L855 fn `bestEvolveTotal`
- L862 **export** fn `usesHyperEnergy`
- L870 **export** fn `sasageruCandidates`
- L882 **export** fn `minimalSacrifice`
- L897 **export** fn `playLimitReached`
- L912 **export** fn `isAura`
- L916 **export** fn `isCrossGear`
- L921 **export** fn `isGrCard`
- L926 **export** fn `canCross`
- L936 **export** fn `cannotLeaveNow`
- L946 **export** fn `cannotLose`
- L956 **export** fn `handProtected`
- L961 **export** fn `forcedAttackers`
- L966 **export** fn `entryBlocked`
- L977 **export** fn `useBlocked`
- L995 **export** fn `freeCross`
- L1000 **export** fn `crossCost`
- L1012 **export** fn `crossPayment`
- L1017 **export** fn `playRestriction`
- L1051 **export** fn `isSummoningSick`
- L1060 **export** fn `canAttackWith`
- L1064 fn `canAttackWithImpl`
- L1083 **export** fn `attackTargets`
- L1087 fn `attackTargetsImpl`
- L1126 **export** fn `blockersFor`
- L1156 fn `wantsPermanent`
- L1160 **export** fn `targetCandidates`
- L1189 **export** fn `countQuantity`
- L1215 **export** fn `evalCondition`
- L1390 fn `simpleSpec`
- L1395 **export** fn `multiEvolveSpec`
- L1400 **export** fn `evolveSourceCandidates`
- L1413 **export** fn `validEvolveSources`
- L1424 **export** fn `defaultEvolveSources`
- L1448 **export** fn `evolutionBases`
- L1464 fn `matchesEvolvesFrom`
- L1473 **export** fn `canBeEvolutionSource`
- L1487 **export** fn `choosePayment`
- L1494 **export** fn `untappedPaySources`
- L1502 **export** fn `manaNumber`
- L1507 **export** fn `payMana`
- L1555 fn `assignCivs`
- L1573 **export** fn `altCost`
- L1595 **export** fn `altPayment`
- L1600 **export** fn `altPlaysOf`
- L1617 **export** fn `altUsable`
- L1633 **export** fn `canPlayAlt`
- L1641 **export** fn `fushigiCandidates`
- L1645 **export** fn `canPlay`
- L1649 fn `canPlayImpl`
- L1669 **export** fn `untappedManaCount`
- L1674 **export** fn `resolvingSpells`
- L1681 **export** fn `handCards`
- L1688 **export** fn `zoneList`
- L1692 **export** fn `isIdle`
- L1696 **export** fn `instancesIn`
- L1701 **export** fn `attackSwapCandidates`
- L1728 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1217 · and:1219 · or:1221 · compare:1223 · attackedThisTurn:1228 · linkedWith:1230 · extraTurnNow:1236 · selfIsEvolution:1238 · summonedThisTurn:1244 · castThisTurn:1246 · turnTally:1248 · chosenDistinctNames:1258 · didNot:1262 · leftBattleThisTurn:1264 · shieldLeftThisTurn:1266 · enteredFreeThisTurn:1268 · nthAttackThisTurn:1270 · enteredNamedThisTurn:1272 · firstAttackThisTurn:1274 · crossed:1276 · entry:1280 · godLinked:1289 · shieldForce:1291 · selfPower:1295 · paidWithRace:1300 · hadUnderCost:1302 · godLinkCount:1304 · selfMatches:1306 · attackingPlayer:1308 · shieldAddedThisTurn:1310 · destroyedThisTurn:1312 · selfAttacking:1314 · civsInBattle:1316 · gearAttached:1328 · selfTapped:1332 · wonBattleThisTurn:1334 · selfEnteredThisTurn:1336 · attackedWithPower:1338 · subjectEnteredFree:1342 · enteredThisTurn:1344 · underCount:1348 · opponentTurn:1350 · inExtraTurn:1352 · shieldsBrokenThisTurn:1354 · playedFreeThisTurn:1356 · enteredByRevolution:1360 · usedThisTurn:1362 · chosenMatches:1364 · selfEnteredByAlt:1368 · selfHyper:1370 · selfSealed:1372 · manaPutThisTurn:1374 · selfUntappedAtStart:1376 · firstTapThisTurn:1378

